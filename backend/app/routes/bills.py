import logging
from typing import Optional
from fastapi import APIRouter, Query, HTTPException, status as http_status
from app.models.signal import BillListResponse
from app.services.fabric_service import fabric_service

router = APIRouter(prefix="/bills", tags=["Bills"])
logger = logging.getLogger("signal.routes.bills")

@router.get("", response_model=BillListResponse)
def get_bills(
    status: Optional[str] = Query(None, description="Filter by status (e.g., 'completed', 'action_required')"),
    company_or_provider: Optional[str] = Query(None, description="Filter by provider name"),
    limit: Optional[int] = Query(None, ge=1, le=500, description="Max records to return"),
    offset: Optional[int] = Query(None, ge=0, description="Offset for pagination"),
):
    """
    Read bill records directly from Microsoft Fabric OneLake Lakehouse (dbo.bills).
    Supports parameterized filtering by status, company_or_provider.
    """
    try:
        bills = fabric_service.get_bills(
            status=status,
            company_or_provider=company_or_provider,
            limit=limit,
            offset=offset
        )
        return BillListResponse(count=len(bills), bills=bills)
    except Exception as e:
        logger.error(f"Failed to fetch bills from Fabric: {str(e)}")
        raise HTTPException(
            status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to query bills from Microsoft Fabric: {str(e)}"
        )
