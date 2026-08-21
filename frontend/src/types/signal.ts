export interface Signal {
  email_id: string;
  sender_email?: string | null;
  subject?: string | null;
  received_at?: string | null;
  processing_tier?: string | null;
  category?: string | null;
  entity_type?: string | null;
  company_or_provider?: string | null;
  role_or_bill_type?: string | null;
  stage?: string | null;
  status?: string | null;
  deadline?: string | null;
  amount?: string | null;
  currency?: string | null;
  next_action?: string | null;
  summary?: string | null;
  ai_status?: string | null;
  focus_bucket?: string | null;
}

export interface SignalListResponse {
  count: number;
  signals: Signal[];
}

export interface OverviewResponse {
  total_emails: number;
  auto_handled: number;
  ai_signals: number;
  ai_avoided_percentage: number;
  action_required: number;
  waiting: number;
  completed: number;
  focus_buckets: {
    'Do Now': number;
    'Today': number;
    'This Week': number;
    'Waiting': number;
    'Completed': number;
    'Ignored': number;
    [key: string]: number;
  };
  entity_types: {
    'job_application'?: number;
    'bill'?: number;
    'other'?: number;
    [key: string]: number | undefined;
  };
  processing_tiers: {
    '0'?: number;
    '1'?: number;
    '2'?: number;
    [key: string]: number | undefined;
  };
}

export interface JobApplication {
  email_id: string;
  company_or_provider?: string | null;
  role_or_bill_type?: string | null;
  stage?: string | null;
  status?: string | null;
  deadline?: string | null;
  next_action?: string | null;
  summary?: string | null;
  received_at?: string | null;
  subject?: string | null;
  sender_email?: string | null;
  processing_tier?: string | null;
  ai_status?: string | null;
  entity_type?: string | null;
}

export interface JobListResponse {
  count: number;
  jobs: JobApplication[];
}

export interface Bill {
  email_id: string;
  company_or_provider?: string | null;
  role_or_bill_type?: string | null;
  status?: string | null;
  deadline?: string | null;
  amount?: string | null;
  currency?: string | null;
  next_action?: string | null;
  summary?: string | null;
  received_at?: string | null;
  stage?: string | null;
  subject?: string | null;
  sender_email?: string | null;
  processing_tier?: string | null;
  ai_status?: string | null;
  entity_type?: string | null;
}

export interface BillListResponse {
  count: number;
  bills: Bill[];
}

export interface TimelineEvent {
  email_id: string;
  received_at?: string | null;
  stage?: string | null;
  status?: string | null;
  subject?: string | null;
  summary?: string | null;
  next_action?: string | null;
  deadline?: string | null;
}

export interface TimelineGroup {
  entity_type: string;
  company_or_provider: string;
  role_or_bill_type?: string | null;
  events: TimelineEvent[];
}

export interface TimelineResponse {
  count: number;
  items: TimelineGroup[];
}

export interface HealthResponse {
  status: string;
  fabric_connection: boolean;
  database?: string | null;
  error?: string | null;
}

export type FocusBucketType = 'Do Now' | 'Today' | 'This Week' | 'Waiting' | 'Completed' | 'Ignored';

export type NavigationTab = 'command-center' | 'jobs' | 'bills' | 'timeline' | 'ask-signal';
