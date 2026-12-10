import { useCallback, useEffect, useRef, useState } from 'react';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Runs an async fetcher with loading/error state. Errors are surfaced to the
 * caller (never swallowed), and a late response after unmount is ignored.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: readonly unknown[] = [], enabled = true): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const retry = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!enabled) return; // deferred (e.g. below-fold section): stay in loading state
    let cancelled = false;
    setLoading(true);
    setError(null);
    // Drop previous data so consumers never render/download stale results
    // under new parameters (e.g. Procurement page 2 showing page 1 rows).
    setData(null);
    fnRef
      .current()
      .then((value) => {
        if (!cancelled) {
          setData(value);
          setLoading(false);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Something went wrong while loading.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, enabled]);

  return { data, loading, error, retry };
}
