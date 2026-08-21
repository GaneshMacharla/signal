import logging
from typing import Optional
from fastapi import APIRouter, Query, HTTPException, status as http_status
from app.models.signal import Signal, SignalListResponse
from app.services.fabric_service import fabric_service

router = APIRouter(prefix="/signals", tags=["Signals"])
logger = logging.getLogger("signal.routes.signals")

@router.get("", response_model=SignalListResponse)
def get_signals(
    bucket: Optional[str] = Query(None, description="Filter by focus bucket (e.g., 'Do Now', 'Today', 'This Week', 'Waiting', 'Completed', 'Ignored')"),
    entity_type: Optional[str] = Query(None, description="Filter by entity type (e.g., 'Job Application', 'Bill')"),
    processing_tier: Optional[str] = Query(None, description="Filter by processing tier (e.g., 'Tier 0', 'Tier 1', 'Tier 2')"),
    status: Optional[str] = Query(None, description="Filter by status (e.g., 'Action Required', 'Waiting', 'Completed')"),
    limit: Optional[int] = Query(None, ge=1, le=500, description="Max number of signals to return"),
    offset: Optional[int] = Query(None, ge=0, description="Offset for pagination"),
):
    """
    Read processed email signals from Microsoft Fabric OneLake Lakehouse (dbo.signals_for_bi).
    Returns count and array of signals.
    """
    try:
        signals = fabric_service.get_signals(
            bucket=bucket,
            entity_type=entity_type,
            processing_tier=processing_tier,
            status=status,
            limit=limit,
            offset=offset
        )
        return SignalListResponse(count=len(signals), signals=signals)
    except Exception as e:
        logger.error(f"Failed to fetch signals from Fabric: {str(e)}")
        raise HTTPException(
            status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to query signals from Microsoft Fabric: {str(e)}"
        )

@router.get("/{email_id}", response_model=Signal)
def get_signal_by_id(email_id: str):
    """
    Read a single email signal by email_id from Microsoft Fabric OneLake Lakehouse.
    """
    try:
        signal = fabric_service.get_signal_by_id(email_id)
        if not signal:
            raise HTTPException(
                status_code=http_status.HTTP_404_NOT_FOUND,
                detail=f"Signal with email_id '{email_id}' not found in Microsoft Fabric"
            )
        return signal
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch signal {email_id} from Fabric: {str(e)}")
        raise HTTPException(
            status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to query signal from Microsoft Fabric: {str(e)}"
        )
