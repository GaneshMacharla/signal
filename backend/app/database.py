import logging
import pyodbc
from contextlib import contextmanager
from typing import Generator, Any, List, Dict
from app.config import settings
from app.auth import entra_auth_manager, SQL_COPT_SS_ACCESS_TOKEN

logger = logging.getLogger("signal.database")


def build_connection_string() -> str:
    """
    Builds the clean ODBC connection string for Microsoft Fabric SQL Analytics Endpoint.
    
    IMPORTANT: When supplying an access token via SQL_COPT_SS_ACCESS_TOKEN (1256),
    do NOT include Authentication=ActiveDirectoryInteractive, UID, or PWD in the connection string.
    """
    driver = settings.FABRIC_ODBC_DRIVER
    server = settings.FABRIC_SERVER
    database = settings.FABRIC_DATABASE
    
    if not server:
        raise ValueError(
            "FABRIC_SERVER environment variable is not set. Please configure .env with your Microsoft Fabric SQL Analytics Endpoint."
        )
        
    params = [
        f"Driver={{{driver}}}",
        f"Server={server}",
        f"Database={database}",
        "Encrypt=yes",
        "TrustServerCertificate=no",
        "Connection Timeout=30",
    ]
    
    return ";".join(params) + ";"


@contextmanager
def get_connection() -> Generator[pyodbc.Connection, None, None]:
    """
    Context manager for Microsoft Fabric SQL Analytics Endpoint database connections.
    
    Creates a fresh connection per request/query using persistent Entra authentication
    (reused Azure Identity credential object with cached token / automatic refresh),
    and reliably closes the connection upon exit.
    """
    conn = None
    try:
        # Acquire token struct via persistent Azure Identity auth manager
        token_struct = entra_auth_manager.get_token_struct()
        conn_str = build_connection_string()
        
        # Connect using SQL_COPT_SS_ACCESS_TOKEN attribute 1256
        conn = pyodbc.connect(conn_str, attrs_before={SQL_COPT_SS_ACCESS_TOKEN: token_struct})
        yield conn
    except pyodbc.Error as e:
        logger.error(f"Fabric SQL Connection Error: {str(e)}")
        raise
    finally:
        if conn:
            try:
                conn.close()
            except Exception as close_err:
                logger.warning(f"Error closing Fabric connection: {str(close_err)}")


def execute_query(query: str, params: tuple = ()) -> List[Dict[str, Any]]:
    """
    Executes a read-only parameterized query against Fabric SQL Analytics Endpoint
    and returns a list of dictionaries.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        try:
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
                
            columns = [column[0] for column in cursor.description] if cursor.description else []
            rows = cursor.fetchall()
            
            result = []
            for row in rows:
                result.append(dict(zip(columns, row)))
            return result
        finally:
            cursor.close()


def test_connection() -> Dict[str, Any]:
    """Tests connection to Microsoft Fabric SQL Analytics Endpoint."""
    try:
        results = execute_query("SELECT 1 AS connection_test;")
        if results and results[0].get("connection_test") == 1:
            return {"status": "healthy", "fabric_connection": True, "database": settings.FABRIC_DATABASE}
        return {"status": "unhealthy", "fabric_connection": False, "error": "Query returned unexpected result"}
    except Exception as e:
        logger.error(f"Fabric Health Check Failed: {str(e)}")
        return {"status": "unhealthy", "fabric_connection": False, "error": str(e)}
