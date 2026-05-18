import { useState, useCallback } from 'react';
import { apiClient } from '@/shared/utils/api';

/**
 * Generic hook for one-off API requests (non-query/mutation use cases).
 * Usage: const { data, isLoading, error, execute } = useApi();
 *        await execute(() => apiClient.get('/some-endpoint'));
 */
const useApi = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (apiFn) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFn();
      setData(response.data);
      return response.data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { data, isLoading, error, execute, reset };
};

export default useApi;
