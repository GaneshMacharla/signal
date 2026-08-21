import os
import struct
import logging
from pathlib import Path
from typing import Optional
from azure.identity import (
    TokenCachePersistenceOptions,
    DeviceCodeCredential,
    InteractiveBrowserCredential,
    ClientSecretCredential,
    AuthenticationRecord,
)
from app.config import settings

logger = logging.getLogger("signal.auth")

# SQL_COPT_SS_ACCESS_TOKEN connection attribute for Microsoft ODBC Driver 17/18
SQL_COPT_SS_ACCESS_TOKEN = 1256

# Azure SQL Database / Fabric SQL Endpoint default scope
FABRIC_SQL_SCOPE = "https://database.windows.net/.default"

# Path to the serialized AuthenticationRecord (identity metadata only, no secrets or raw tokens)
AUTH_RECORD_FILE = Path(__file__).resolve().parent.parent / ".fabric_auth_record"


class EntraAuthManager:
    """
    Manages persistent Microsoft Entra ID authentication and token caching for Microsoft Fabric.
    
    Key Features:
    - Reuses a single credential instance across all FastAPI requests.
    - Uses azure.identity TokenCachePersistenceOptions for cross-process persistent caching on disk.
    - MSAL handles silent automatic token refresh using the stored refresh token when the access token expires.
    - Never stores raw access tokens in .env or prints them.
    - Does not require interactive login for API requests after initial authentication.
    """
    
    def __init__(self):
        self._cache_options = TokenCachePersistenceOptions(
            name=settings.FABRIC_CACHE_NAME,
            allow_unencrypted_storage=True
        )
        self._credential = None
        self._auth_record: Optional[AuthenticationRecord] = None
        self._initialize_credential()

    def _initialize_credential(self) -> None:
        """Initializes the Azure Identity credential object once."""
        auth_mode = settings.FABRIC_AUTH_MODE
        
        # 1. Service Principal mode if explicit client credentials configured
        if auth_mode == "ActiveDirectoryServicePrincipal" and settings.FABRIC_CLIENT_ID and settings.FABRIC_CLIENT_SECRET:
            logger.info("Initializing ClientSecretCredential for Fabric authentication")
            self._credential = ClientSecretCredential(
                tenant_id=settings.FABRIC_TENANT_ID,
                client_id=settings.FABRIC_CLIENT_ID,
                client_secret=settings.FABRIC_CLIENT_SECRET,
            )
            return

        # 2. Check for existing persisted AuthenticationRecord
        if AUTH_RECORD_FILE.exists():
            try:
                with open(AUTH_RECORD_FILE, "r", encoding="utf-8") as f:
                    serialized_record = f.read().strip()
                if serialized_record:
                    self._auth_record = AuthenticationRecord.deserialize(serialized_record)
                    logger.info(
                        f"Loaded persistent Entra authentication record for user: {self._auth_record.username}"
                    )
                    self._credential = DeviceCodeCredential(
                        tenant_id=self._auth_record.tenant_id or settings.FABRIC_TENANT_ID,
                        client_id=self._auth_record.client_id,
                        cache_persistence_options=self._cache_options,
                        authentication_record=self._auth_record,
                    )
                    return
            except Exception as e:
                logger.warning(f"Could not load .fabric_auth_record: {e}. Falling back to default credential.")

        # 3. Default credential with persistent cache
        logger.info("Initializing persistent DeviceCodeCredential for Fabric")
        self._credential = DeviceCodeCredential(
            tenant_id=settings.FABRIC_TENANT_ID,
            cache_persistence_options=self._cache_options,
        )

    def set_auth_record(self, auth_record: AuthenticationRecord) -> None:
        """Sets active AuthenticationRecord and re-initializes credential."""
        self._auth_record = auth_record
        self.save_auth_record(auth_record)
        self._credential = DeviceCodeCredential(
            tenant_id=auth_record.tenant_id or settings.FABRIC_TENANT_ID,
            client_id=auth_record.client_id,
            cache_persistence_options=self._cache_options,
            authentication_record=auth_record,
        )

    def save_auth_record(self, auth_record: AuthenticationRecord) -> None:
        """Saves serialized AuthenticationRecord to disk (metadata only, no secrets)."""
        try:
            with open(AUTH_RECORD_FILE, "w", encoding="utf-8") as f:
                f.write(auth_record.serialize())
            logger.info("Saved Entra authentication record successfully")
        except Exception as e:
            logger.error(f"Failed to save authentication record: {e}")

    def get_token_struct(self) -> bytes:
        """
        Acquires an Entra ID access token using Azure Identity and formats it as a
        binary struct for pyodbc attribute SQL_COPT_SS_ACCESS_TOKEN (1256).
        
        Azure Identity / MSAL automatically handles:
        - In-memory and persistent token cache hits.
        - Silent token refresh using the stored refresh token when access token is near expiry.
        """
        if self._credential is None:
            self._initialize_credential()
            
        try:
            # azure.identity automatically checks cache first, then uses refresh token if expired
            token_obj = self._credential.get_token(FABRIC_SQL_SCOPE)
            
            # Pack token bytes into UTF-16-LE struct for ODBC SQL_COPT_SS_ACCESS_TOKEN
            token_bytes = token_obj.token.encode("utf-16-le")
            token_struct = struct.pack(f"<I{len(token_bytes)}s", len(token_bytes), token_bytes)
            return token_struct
            
        except Exception as e:
            logger.error(f"Failed to acquire Entra ID access token from Azure Identity: {e}")
            raise


# Global singleton instance reused across all FastAPI requests
entra_auth_manager = EntraAuthManager()
