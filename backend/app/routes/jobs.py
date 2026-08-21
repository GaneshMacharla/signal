import logging
from typing import Optional
from fastapi import APIRouter, Query, HTTPException, status as http_status
from app.models.signal import JobListResponse
from app.services.fabric_service import fabric_service

router = APIRouter(prefix="/jobs", tags=["Jobs"])
logger = logging.getLogger("signal.routes.jobs")

@router.get("", response_model=JobListResponse)
def get_jobs(
    status: Optional[str] = Query(None, description="Filter by status (e.g., 'action_required', 'waiting')"),
    stage: Optional[str] = Query(None, description="Filter by stage (e.g., 'interview invitation', 'shortlisted')"),
    company: Optional[str] = Query(None, description="Filter by company name"),
    limit: Optional[int] = Query(None, ge=1, le=500, description="Max records to return"),
    offset: Optional[int] = Query(None, ge=0, description="Offset for pagination"),
):
    """
    Read job applications directly from Microsoft Fabric OneLake Lakehouse (dbo.job_applications).
    Supports parameterized filtering by status, stage, company.
    """
    try:
        jobs = fabric_service.get_jobs(
            status=status,
            stage=stage,
            company=company,
            limit=limit,
            offset=offset
        )
        return JobListResponse(count=len(jobs), jobs=jobs)
    except Exception as e:
        logger.error(f"Failed to fetch job applications from Fabric: {str(e)}")
        raise HTTPException(
            status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to query job applications from Microsoft Fabric: {str(e)}"
        )
