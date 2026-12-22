'use client';
import { useCallback, useEffect, useState } from 'react';

// Runs an async loader; `loader` must be stable (module-level or useCallback).
export function useAsync(loader) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    loader()
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((e) => setState({ data: null, error: e.message || 'Something went wrong.', loading: false }));
  }, [loader]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
