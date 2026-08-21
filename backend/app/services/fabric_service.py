import logging
from typing import List, Dict, Any, Optional
from collections import defaultdict
from app.database import execute_query
from app.models.signal import (
    Signal,
    OverviewResponse,
    JobApplication,
    Bill,
    TimelineGroup,
    TimelineEvent,
    TimelineResponse
)

logger = logging.getLogger("signal.fabric_service")

class FabricService:
    @staticmethod
    def get_signals(
        bucket: Optional[str] = None,
        entity_type: Optional[str] = None,
        processing_tier: Optional[str] = None,
        status: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None
    ) -> List[Signal]:
        """
        Fetch signals from dbo.signals_for_bi in Microsoft Fabric OneLake Lakehouse.
        Supports parameterized filtering by bucket, entity_type, tier, status, limit, offset.
        """
        query = """
            SELECT 
                email_id,
                sender_email,
                subject,
                received_at,
                processing_tier,
                category,
                entity_type,
                company_or_provider,
                role_or_bill_type,
                stage,
                status,
                deadline,
                amount,
                currency,
                next_action,
                summary,
                ai_status,
                focus_bucket
            FROM dbo.signals_for_bi
            WHERE 1=1
        """
        params: List[Any] = []
        
        if bucket:
            clean_bucket = bucket.replace("%20", " ").strip()
            query += " AND LOWER(focus_bucket) = LOWER(?)"
            params.append(clean_bucket)
            
        if entity_type:
            clean_entity = entity_type.replace(" ", "_").lower()
            query += " AND (LOWER(entity_type) = LOWER(?) OR LOWER(entity_type) = LOWER(?))"
            params.extend([entity_type, clean_entity])
            
        if processing_tier is not None:
            tier_str = str(processing_tier).lower().replace("tier", "").strip()
            try:
                tier_int = int(tier_str)
                query += " AND (processing_tier = ? OR processing_tier = ?)"
                params.extend([tier_int, str(tier_int)])
            except ValueError:
                query += " AND processing_tier = ?"
                params.append(processing_tier)
            
        if status:
            clean_status = status.replace(" ", "_").lower()
            query += " AND (LOWER(status) = LOWER(?) OR LOWER(status) = LOWER(?))"
            params.extend([status, clean_status])
            
        query += " ORDER BY received_at DESC"
        
        if limit is not None and offset is not None:
            query += f" OFFSET {int(offset)} ROWS FETCH NEXT {int(limit)} ROWS ONLY"
        elif limit is not None:
            query = query.replace("SELECT", f"SELECT TOP {int(limit)}", 1)
            
        try:
            rows = execute_query(query, tuple(params))
            signals: List[Signal] = []
            for row in rows:
                if row.get("received_at") is not None:
                    row["received_at"] = str(row["received_at"])
                if row.get("amount") is not None:
                    row["amount"] = str(row["amount"])
                if row.get("processing_tier") is not None:
                    row["processing_tier"] = str(row["processing_tier"])
                signals.append(Signal(**row))
            return signals
        except Exception as e:
            logger.error(f"Error querying signals from Fabric: {str(e)}")
            raise

    @staticmethod
    def get_signal_by_id(email_id: str) -> Optional[Signal]:
        """Fetch a single signal by email_id from dbo.signals_for_bi."""
        query = """
            SELECT 
                email_id,
                sender_email,
                subject,
                received_at,
                processing_tier,
                category,
                entity_type,
                company_or_provider,
                role_or_bill_type,
                stage,
                status,
                deadline,
                amount,
                currency,
                next_action,
                summary,
                ai_status,
                focus_bucket
            FROM dbo.signals_for_bi
            WHERE email_id = ?
        """
        try:
            rows = execute_query(query, (email_id,))
            if not rows:
                return None
            row = rows[0]
            if row.get("received_at") is not None:
                row["received_at"] = str(row["received_at"])
            if row.get("amount") is not None:
                row["amount"] = str(row["amount"])
            if row.get("processing_tier") is not None:
                row["processing_tier"] = str(row["processing_tier"])
            return Signal(**row)
        except Exception as e:
            logger.error(f"Error querying signal {email_id} from Fabric: {str(e)}")
            raise

    @staticmethod
    def get_overview() -> OverviewResponse:
        """
        Calculate executive overview metrics directly from Microsoft Fabric OneLake Lakehouse (dbo.signals_for_bi).
        Uses SQL aggregation for high efficiency and zero hardcoded metrics.
        """
        # 1. Main summary metrics
        agg_query = """
            SELECT 
                COUNT(*) AS total_emails,
                SUM(CASE WHEN processing_tier IN (0, 1, '0', '1') THEN 1 ELSE 0 END) AS auto_handled,
                SUM(CASE WHEN processing_tier IN (2, '2') THEN 1 ELSE 0 END) AS ai_signals,
                SUM(CASE WHEN LOWER(status) = 'action_required' THEN 1 ELSE 0 END) AS action_required,
                SUM(CASE WHEN LOWER(status) = 'waiting' THEN 1 ELSE 0 END) AS waiting,
                SUM(CASE WHEN LOWER(status) = 'completed' THEN 1 ELSE 0 END) AS completed
            FROM dbo.signals_for_bi;
        """
        agg_rows = execute_query(agg_query)
        main_stats = agg_rows[0] if agg_rows else {}
        
        total_emails = int(main_stats.get("total_emails") or 0)
        auto_handled = int(main_stats.get("auto_handled") or 0)
        ai_signals = int(main_stats.get("ai_signals") or 0)
        action_required = int(main_stats.get("action_required") or 0)
        waiting = int(main_stats.get("waiting") or 0)
        completed = int(main_stats.get("completed") or 0)
        
        ai_avoided_percentage = round((auto_handled / total_emails) * 100.0, 1) if total_emails > 0 else 0.0

        # 2. Focus buckets aggregation
        bucket_query = "SELECT focus_bucket, COUNT(*) AS cnt FROM dbo.signals_for_bi GROUP BY focus_bucket;"
        bucket_rows = execute_query(bucket_query)
        standard_buckets = ["Do Now", "Today", "This Week", "Waiting", "Completed", "Ignored"]
        focus_buckets: Dict[str, int] = {b: 0 for b in standard_buckets}
        for r in bucket_rows:
            b_name = r.get("focus_bucket")
            if b_name:
                focus_buckets[b_name] = int(r.get("cnt") or 0)

        # 3. Entity types aggregation
        entity_query = "SELECT entity_type, COUNT(*) AS cnt FROM dbo.signals_for_bi GROUP BY entity_type;"
        entity_rows = execute_query(entity_query)
        entity_types: Dict[str, int] = {}
        for r in entity_rows:
            e_name = r.get("entity_type")
            if e_name:
                entity_types[e_name] = int(r.get("cnt") or 0)

        # 4. Processing tiers aggregation
        tier_query = "SELECT processing_tier, COUNT(*) AS cnt FROM dbo.signals_for_bi GROUP BY processing_tier ORDER BY processing_tier;"
        tier_rows = execute_query(tier_query)
        processing_tiers: Dict[str, int] = {}
        for r in tier_rows:
            t_val = r.get("processing_tier")
            if t_val is not None:
                processing_tiers[str(t_val)] = int(r.get("cnt") or 0)

        return OverviewResponse(
            total_emails=total_emails,
            auto_handled=auto_handled,
            ai_signals=ai_signals,
            ai_avoided_percentage=ai_avoided_percentage,
            action_required=action_required,
            waiting=waiting,
            completed=completed,
            focus_buckets=focus_buckets,
            entity_types=entity_types,
            processing_tiers=processing_tiers
        )

    @staticmethod
    def get_jobs(
        status: Optional[str] = None,
        stage: Optional[str] = None,
        company: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None
    ) -> List[JobApplication]:
        """
        Query job applications from dbo.job_applications in Microsoft Fabric Lakehouse.
        Supports parameterized filtering by status, stage, company, limit, offset.
        """
        query = """
            SELECT 
                email_id,
                company_or_provider,
                role_or_bill_type,
                stage,
                status,
                deadline,
                next_action,
                summary,
                received_at,
                subject,
                sender_email,
                processing_tier,
                ai_status,
                entity_type
            FROM dbo.job_applications
            WHERE 1=1
        """
        params: List[Any] = []
        
        if status:
            clean_status = status.replace(" ", "_").lower()
            query += " AND (LOWER(status) = LOWER(?) OR LOWER(status) = LOWER(?))"
            params.extend([status, clean_status])
            
        if stage:
            query += " AND LOWER(stage) = LOWER(?)"
            params.append(stage)
            
        if company:
            query += " AND LOWER(company_or_provider) LIKE LOWER(?)"
            params.append(f"%{company}%")
            
        query += " ORDER BY received_at DESC"
        
        if limit is not None and offset is not None:
            query += f" OFFSET {int(offset)} ROWS FETCH NEXT {int(limit)} ROWS ONLY"
        elif limit is not None:
            query = query.replace("SELECT", f"SELECT TOP {int(limit)}", 1)
            
        try:
            rows = execute_query(query, tuple(params))
            jobs: List[JobApplication] = []
            for row in rows:
                if row.get("received_at") is not None:
                    row["received_at"] = str(row["received_at"])
                if row.get("processing_tier") is not None:
                    row["processing_tier"] = str(row["processing_tier"])
                jobs.append(JobApplication(**row))
            return jobs
        except Exception as e:
            logger.error(f"Error querying job applications from Fabric: {str(e)}")
            raise

    @staticmethod
    def get_bills(
        status: Optional[str] = None,
        company_or_provider: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None
    ) -> List[Bill]:
        """
        Query bills from dbo.bills in Microsoft Fabric Lakehouse.
        Supports parameterized filtering by status, company_or_provider, limit, offset.
        """
        query = """
            SELECT 
                email_id,
                company_or_provider,
                role_or_bill_type,
                status,
                deadline,
                amount,
                currency,
                next_action,
                summary,
                received_at,
                stage,
                subject,
                sender_email,
                processing_tier,
                ai_status,
                entity_type
            FROM dbo.bills
            WHERE 1=1
        """
        params: List[Any] = []
        
        if status:
            clean_status = status.replace(" ", "_").lower()
            query += " AND (LOWER(status) = LOWER(?) OR LOWER(status) = LOWER(?))"
            params.extend([status, clean_status])
            
        if company_or_provider:
            query += " AND LOWER(company_or_provider) LIKE LOWER(?)"
            params.append(f"%{company_or_provider}%")
            
        query += " ORDER BY received_at DESC"
        
        if limit is not None and offset is not None:
            query += f" OFFSET {int(offset)} ROWS FETCH NEXT {int(limit)} ROWS ONLY"
        elif limit is not None:
            query = query.replace("SELECT", f"SELECT TOP {int(limit)}", 1)
            
        try:
            rows = execute_query(query, tuple(params))
            bills: List[Bill] = []
            for row in rows:
                if row.get("received_at") is not None:
                    row["received_at"] = str(row["received_at"])
                if row.get("amount") is not None:
                    row["amount"] = str(row["amount"])
                if row.get("processing_tier") is not None:
                    row["processing_tier"] = str(row["processing_tier"])
                bills.append(Bill(**row))
            return bills
        except Exception as e:
            logger.error(f"Error querying bills from Fabric: {str(e)}")
            raise

    @staticmethod
    def get_timeline() -> TimelineResponse:
        """
        Generate chronological timeline data from actual dbo.job_applications and dbo.bills records in Fabric.
        Does not invent events; groups and orders real email stages chronologically.
        """
        try:
            # Query all job applications ordered chronologically
            job_rows = execute_query("""
                SELECT 
                    email_id,
                    company_or_provider,
                    role_or_bill_type,
                    stage,
                    status,
                    deadline,
                    next_action,
                    summary,
                    received_at,
                    subject,
                    entity_type
                FROM dbo.job_applications
                ORDER BY received_at ASC;
            """)
            
            # Query all bills ordered chronologically
            bill_rows = execute_query("""
                SELECT 
                    email_id,
                    company_or_provider,
                    role_or_bill_type,
                    stage,
                    status,
                    deadline,
                    next_action,
                    summary,
                    received_at,
                    subject,
                    entity_type
                FROM dbo.bills
                ORDER BY received_at ASC;
            """)
            
            # Group by (entity_type, company_or_provider)
            groups: Dict[tuple, Dict[str, Any]] = {}
            
            for row in job_rows + bill_rows:
                company = row.get("company_or_provider") or "Unknown"
                entity_type = row.get("entity_type") or "job_application"
                role = row.get("role_or_bill_type")
                key = (entity_type, company)
                
                if key not in groups:
                    groups[key] = {
                        "entity_type": entity_type,
                        "company_or_provider": company,
                        "role_or_bill_type": role,
                        "events": []
                    }
                elif not groups[key]["role_or_bill_type"] and role:
                    groups[key]["role_or_bill_type"] = role
                    
                groups[key]["events"].append(
                    TimelineEvent(
                        email_id=row.get("email_id") or "",
                        received_at=str(row.get("received_at")) if row.get("received_at") is not None else None,
                        stage=row.get("stage"),
                        status=row.get("status"),
                        subject=row.get("subject"),
                        summary=row.get("summary"),
                        next_action=row.get("next_action"),
                        deadline=row.get("deadline")
                    )
                )
                
            timeline_items = [
                TimelineGroup(
                    entity_type=item["entity_type"],
                    company_or_provider=item["company_or_provider"],
                    role_or_bill_type=item["role_or_bill_type"],
                    events=item["events"]
                )
                for item in groups.values()
            ]
            
            return TimelineResponse(count=len(timeline_items), items=timeline_items)
            
        except Exception as e:
            logger.error(f"Error querying timeline from Fabric: {str(e)}")
            raise

fabric_service = FabricService()
