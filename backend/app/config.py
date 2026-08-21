import os
from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    APP_NAME: str = "Signal — AI Executive Email Assistant API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Fabric SQL Analytics Endpoint Configuration
    FABRIC_SERVER: str = Field(default_factory=lambda: os.getenv("FABRIC_SERVER", ""))
    FABRIC_DATABASE: str = Field(default_factory=lambda: os.getenv("FABRIC_DATABASE", "SignalLakehouse"))
    FABRIC_AUTH_MODE: str = Field(default_factory=lambda: os.getenv("FABRIC_AUTH_MODE", "ActiveDirectoryInteractive"))
    FABRIC_TENANT_ID: str = Field(default_factory=lambda: os.getenv("FABRIC_TENANT_ID", "common"))
    FABRIC_CLIENT_ID: str = Field(default_factory=lambda: os.getenv("FABRIC_CLIENT_ID", ""))
    FABRIC_CLIENT_SECRET: str = Field(default_factory=lambda: os.getenv("FABRIC_CLIENT_SECRET", ""))
    FABRIC_USERNAME: str = Field(default_factory=lambda: os.getenv("FABRIC_USERNAME", ""))
    FABRIC_PASSWORD: str = Field(default_factory=lambda: os.getenv("FABRIC_PASSWORD", ""))
    FABRIC_ODBC_DRIVER: str = Field(default_factory=lambda: os.getenv("FABRIC_ODBC_DRIVER", "ODBC Driver 18 for SQL Server"))
    FABRIC_CACHE_NAME: str = Field(default_factory=lambda: os.getenv("FABRIC_CACHE_NAME", "signal_fabric_auth"))
    
    # CORS
    CORS_ORIGINS: str = Field(default_factory=lambda: os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"))
    
    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
