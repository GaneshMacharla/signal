import logging
from fastapi import APIRouter, HTTPException, status
from app.models.signal import TimelineResponse
from app.services.fabric_service import fabric_service

router = APIRouter(prefix="/timeline", tags=["Timeline"])
logger = logging.getLogger("signal.routes.timeline")

@router.get("", response_model=TimelineResponse)
def get_timeline():
    """
    Generate chronological timeline progression from Microsoft Fabric OneLake Lakehouse (dbo.job_applications and dbo.bills).
    Organized by entity type and company/provider with chronological event sequences.
    """
    try:
        return fabric_service.get_timeline()
    except Exception as e:
        logger.error(f"Failed to fetch timeline from Fabric: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to query timeline data from Microsoft Fabric: {str(e)}"
        )
