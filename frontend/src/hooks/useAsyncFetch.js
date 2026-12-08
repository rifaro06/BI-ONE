import { useCallback, useEffect, useState } from 'react';

export function useAsyncFetch(fetcher, errorMessage = 'Gagal memuat data.') {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetcher();
      setData(res);
      return res;
    } catch {
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetcher, errorMessage]);

  useEffect(() => {
    let active = true;
    fetcher()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError(errorMessage);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetcher, errorMessage]);

  return { data, setData, loading, error, reload };
}
