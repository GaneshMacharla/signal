import { useState, useEffect, useCallback } from 'react';
import { HealthResponse } from '../types/signal';
import { api } from '../services/api';

export function useHealth() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const checkHealth = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getHealth();
      setHealth(data);
    } catch {
      setHealth({
        status: 'unhealthy',
        fabric_connection: false,
        error: 'Unable to reach Signal API',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    // Periodically verify health every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  return { health, loading, checkHealth };
}
