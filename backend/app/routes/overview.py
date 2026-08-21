import logging
from fastapi import APIRouter, HTTPException, status
from app.models.signal import OverviewResponse
from app.services.fabric_service import fabric_service

router = APIRouter(tags=["Overview"])
logger = logging.getLogger("signal.routes.overview")

@router.get("/overview", response_model=OverviewResponse)
def get_overview():
    """
    Calculate executive overview metrics directly from Microsoft Fabric OneLake Lakehouse (dbo.signals_for_bi).
    Returns real statistics: total emails, auto-handled, AI signals, AI avoided percentage, status counts, focus buckets, entity types, and processing tiers.
    """
    try:
        return fabric_service.get_overview()
    except Exception as e:
        logger.error(f"Failed to calculate overview metrics from Fabric: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to query overview metrics from Microsoft Fabric: {str(e)}"
        )
