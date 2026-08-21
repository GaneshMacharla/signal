import { useState, useEffect, useCallback } from 'react';
import { Signal } from '../types/signal';
import { api } from '../services/api';

interface UseSignalsParams {
  bucket?: string;
  entity_type?: string;
  processing_tier?: string | number;
  status?: string;
}

export function useSignals(params?: UseSignalsParams) {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSignals = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getSignals(params);
      setSignals(data.signals);
      setCount(data.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch signals');
    } finally {
      setLoading(false);
    }
  }, [params?.bucket, params?.entity_type, params?.processing_tier, params?.status]);

  useEffect(() => {
    fetchSignals();
  }, [fetchSignals]);

  return { signals, count, loading, error, refetch: fetchSignals };
}
