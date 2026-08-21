import logging
from fastapi import APIRouter, Response, status
from app.database import test_connection
from app.models.signal import HealthResponse

router = APIRouter(tags=["Health"])
logger = logging.getLogger("signal.routes.health")

@router.get("/health", response_model=HealthResponse)
def get_health(response: Response):
    """
    Check connectivity to Microsoft Fabric SQL Analytics Endpoint.
    Returns status and fabric_connection boolean.
    """
    health_result = test_connection()
    if not health_result.get("fabric_connection", False):
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return HealthResponse(
            status="unhealthy",
            fabric_connection=False,
            error=health_result.get("error", "Failed to connect to Microsoft Fabric OneLake Lakehouse SQL Analytics Endpoint")
        )
        
    return HealthResponse(
        status="healthy",
        fabric_connection=True,
        database=health_result.get("database")
    )
