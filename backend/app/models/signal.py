from typing import Optional, List, Dict
from pydantic import BaseModel, Field

class Signal(BaseModel):
    email_id: str
    sender_email: Optional[str] = None
    subject: Optional[str] = None
    received_at: Optional[str] = None
    processing_tier: Optional[str] = None
    category: Optional[str] = None
    entity_type: Optional[str] = None
    company_or_provider: Optional[str] = None
    role_or_bill_type: Optional[str] = None
    stage: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[str] = None
    amount: Optional[str] = None
    currency: Optional[str] = None
    next_action: Optional[str] = None
    summary: Optional[str] = None
    ai_status: Optional[str] = None
    focus_bucket: Optional[str] = None

class SignalListResponse(BaseModel):
    count: int
    signals: List[Signal]

class HealthResponse(BaseModel):
    status: str
    fabric_connection: bool
    database: Optional[str] = None
    error: Optional[str] = None

class RootResponse(BaseModel):
    service: str
    status: str
    version: Optional[str] = None

class OverviewResponse(BaseModel):
    total_emails: int
    auto_handled: int
    ai_signals: int
    ai_avoided_percentage: float
    action_required: int
    waiting: int
    completed: int
    focus_buckets: Dict[str, int]
    entity_types: Dict[str, int]
    processing_tiers: Dict[str, int]

class JobApplication(BaseModel):
    email_id: str
    company_or_provider: Optional[str] = None
    role_or_bill_type: Optional[str] = None
    stage: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[str] = None
    next_action: Optional[str] = None
    summary: Optional[str] = None
    received_at: Optional[str] = None
    subject: Optional[str] = None
    sender_email: Optional[str] = None
    processing_tier: Optional[str] = None
    ai_status: Optional[str] = None
    entity_type: Optional[str] = "job_application"

class JobListResponse(BaseModel):
    count: int
    jobs: List[JobApplication]

class Bill(BaseModel):
    email_id: str
    company_or_provider: Optional[str] = None
    role_or_bill_type: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[str] = None
    amount: Optional[str] = None
    currency: Optional[str] = None
    next_action: Optional[str] = None
    summary: Optional[str] = None
    received_at: Optional[str] = None
    stage: Optional[str] = None
    subject: Optional[str] = None
    sender_email: Optional[str] = None
    processing_tier: Optional[str] = None
    ai_status: Optional[str] = None
    entity_type: Optional[str] = "bill"

class BillListResponse(BaseModel):
    count: int
    bills: List[Bill]

class TimelineEvent(BaseModel):
    email_id: str
    received_at: Optional[str] = None
    stage: Optional[str] = None
    status: Optional[str] = None
    subject: Optional[str] = None
    summary: Optional[str] = None
    next_action: Optional[str] = None
    deadline: Optional[str] = None

class TimelineGroup(BaseModel):
    entity_type: str
    company_or_provider: str
    role_or_bill_type: Optional[str] = None
    events: List[TimelineEvent]

class TimelineResponse(BaseModel):
    count: int
    items: List[TimelineGroup]
