import sys
import logging
import pyodbc
from pathlib import Path
from dotenv import load_dotenv
from azure.identity import (
    TokenCachePersistenceOptions,
    DeviceCodeCredential,
)
from app.config import settings
from app.auth import (
    SQL_COPT_SS_ACCESS_TOKEN,
    FABRIC_SQL_SCOPE,
    AUTH_RECORD_FILE,
    entra_auth_manager,
)
from app.database import build_connection_string

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("signal.authenticate")


def device_code_callback(verification_uri: str, user_code: str, expires_on: float):
    print("\n" + "=" * 64)
    print(" MICROSOFT ENTRA ID AUTHENTICATION REQUIRED")
    print("=" * 64)
    print(f"\n 1. Open your browser and navigate to:  {verification_uri}")
    print(f" 2. Enter this code:                  {user_code}")
    print(f"\n Waiting for sign-in completion in browser...")
    print("=" * 64 + "\n", flush=True)


def authenticate():
    print("\n" + "=" * 64)
    print(" SIGNAL — Microsoft Fabric Entra ID Authentication")
    print("=" * 64)
    print(f" Server:   {settings.FABRIC_SERVER}")
    print(f" Database: {settings.FABRIC_DATABASE}")
    print(f" Cache:    {settings.FABRIC_CACHE_NAME}")
    print("=" * 64 + "\n")

    if not settings.FABRIC_SERVER:
        print("[ERROR] FABRIC_SERVER is not configured in backend/.env")
        sys.exit(1)

    cache_options = TokenCachePersistenceOptions(
        name=settings.FABRIC_CACHE_NAME,
        allow_unencrypted_storage=True
    )

    try:
        print("Starting Microsoft Entra ID Device Code authentication flow...")
        credential = DeviceCodeCredential(
            tenant_id=settings.FABRIC_TENANT_ID,
            prompt_callback=device_code_callback,
            cache_persistence_options=cache_options,
        )

        # Authenticate and obtain AuthenticationRecord
        auth_record = credential.authenticate(scopes=[FABRIC_SQL_SCOPE])
        print(f"\n[SUCCESS] Authenticated as: {auth_record.username} (Tenant: {auth_record.tenant_id})")

        # Save serialized AuthenticationRecord (identity metadata only, never raw tokens)
        with open(AUTH_RECORD_FILE, "w", encoding="utf-8") as f:
            f.write(auth_record.serialize())
        print(f"[SUCCESS] Persisted authentication record to: {AUTH_RECORD_FILE.name}")

        # Update singleton auth manager with new record
        entra_auth_manager.set_auth_record(auth_record)

        # Verify SQL connection using SQL_COPT_SS_ACCESS_TOKEN (1256)
        print("\nVerifying connection to Fabric SQL Analytics Endpoint...")
        token_struct = entra_auth_manager.get_token_struct()
        conn_str = build_connection_string()

        conn = pyodbc.connect(conn_str, attrs_before={SQL_COPT_SS_ACCESS_TOKEN: token_struct})
        cursor = conn.cursor()

        # Test query 1: SELECT 1
        cursor.execute("SELECT 1 AS connection_test;")
        row = cursor.fetchone()
        print(f"[SUCCESS] Test query (SELECT 1) succeeded: {row[0]}")

        # Test query 2: dbo.signals_for_bi count
        cursor.execute("SELECT COUNT(*) AS total_count FROM dbo.signals_for_bi;")
        count_row = cursor.fetchone()
        total_count = count_row[0] if count_row else 0
        print(f"[SUCCESS] Lakehouse dbo.signals_for_bi verified ({total_count} records)")

        cursor.close()
        conn.close()

        print("\n" + "=" * 64)
        print(" AUTHENTICATION & CACHE VERIFICATION COMPLETE")
        print(" Token caching and automatic refresh are now active for local dev.")
        print(" FastAPI can now run without requiring interactive login.")
        print("=" * 64 + "\n")

    except Exception as e:
        print(f"\n[ERROR] Authentication failed: {e}")
        sys.exit(1)


def main():
    authenticate()


if __name__ == "__main__":
    main()
