import {
  Signal,
  SignalListResponse,
  OverviewResponse,
  JobListResponse,
  BillListResponse,
  TimelineResponse,
  HealthResponse,
} from '../types/signal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      let errorDetail = `HTTP ${response.status} ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData?.detail) {
          errorDetail = typeof errorData.detail === 'string' ? errorData.detail : JSON.stringify(errorData.detail);
        } else if (errorData?.error) {
          errorDetail = errorData.error;
        }
      } catch {
        // Ignore JSON parse errors on non-OK responses
      }
      throw new Error(errorDetail);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unexpected network error occurred while connecting to Signal API');
  }
}

export const api = {
  /**
   * Health check verifying connection to Microsoft Fabric SQL Analytics Endpoint
   */
  async getHealth(): Promise<HealthResponse> {
    return fetchJson<HealthResponse>('/api/health');
  },

  /**
   * Executive overview aggregates from dbo.signals_for_bi
   */
  async getOverview(): Promise<OverviewResponse> {
    return fetchJson<OverviewResponse>('/api/overview');
  },

  /**
   * Fetch all processed email signals with optional filters
   */
  async getSignals(params?: {
    bucket?: string;
    entity_type?: string;
    processing_tier?: string | number;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<SignalListResponse> {
    const queryParams = new URLSearchParams();
    if (params?.bucket) queryParams.append('bucket', params.bucket);
    if (params?.entity_type) queryParams.append('entity_type', params.entity_type);
    if (params?.processing_tier !== undefined && params?.processing_tier !== null) {
      queryParams.append('processing_tier', String(params.processing_tier));
    }
    if (params?.status) queryParams.append('status', params.status);
    if (params?.limit) queryParams.append('limit', String(params.limit));
    if (params?.offset) queryParams.append('offset', String(params.offset));

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/signals?${queryString}` : '/api/signals';
    return fetchJson<SignalListResponse>(endpoint);
  },

  /**
   * Fetch single signal by email ID
   */
  async getSignal(emailId: string): Promise<Signal> {
    return fetchJson<Signal>(`/api/signals/${encodeURIComponent(emailId)}`);
  },

  /**
   * Fetch job applications from dbo.job_applications
   */
  async getJobs(params?: {
    status?: string;
    stage?: string;
    company?: string;
    limit?: number;
    offset?: number;
  }): Promise<JobListResponse> {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.stage) queryParams.append('stage', params.stage);
    if (params?.company) queryParams.append('company', params.company);
    if (params?.limit) queryParams.append('limit', String(params.limit));
    if (params?.offset) queryParams.append('offset', String(params.offset));

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/jobs?${queryString}` : '/api/jobs';
    return fetchJson<JobListResponse>(endpoint);
  },

  /**
   * Fetch bills from dbo.bills
   */
  async getBills(params?: {
    status?: string;
    company_or_provider?: string;
    limit?: number;
    offset?: number;
  }): Promise<BillListResponse> {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.company_or_provider) queryParams.append('company_or_provider', params.company_or_provider);
    if (params?.limit) queryParams.append('limit', String(params.limit));
    if (params?.offset) queryParams.append('offset', String(params.offset));

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/bills?${queryString}` : '/api/bills';
    return fetchJson<BillListResponse>(endpoint);
  },

  /**
   * Fetch chronological timeline progression groups
   */
  async getTimeline(): Promise<TimelineResponse> {
    return fetchJson<TimelineResponse>('/api/timeline');
  },
};
