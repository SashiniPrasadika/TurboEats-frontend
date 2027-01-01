import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tiny data-fetching hook.
 *   const { data, loading, error, reload, mutate } = useApi(() => orderService.list(), [], { pollMs: 8000 });
 * - `deps` re-runs the fetcher when they change
 * - `pollMs` silently refreshes in the background (no loading flicker)
 * - `enabled: false` pauses fetching
 */
export default function useApi(fetcher, deps = [], { pollMs = 0, enabled = true, initial = null } = {}) {
  const [state, setState] = useState({ data: initial, loading: enabled, error: null });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const reqId = useRef(0);

  const load = useCallback(async ({ silent = false } = {}) => {
    const id = ++reqId.current;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fetcherRef.current();
      if (id === reqId.current) setState({ data, loading: false, error: null });
      return data;
    } catch (error) {
      if (id === reqId.current) setState((s) => ({ ...s, loading: false, error: silent ? s.error : error }));
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setState((s) => ({ ...s, loading: false }));
      return undefined;
    }
    load();
    return () => {
      reqId.current += 1; // ignore in-flight responses after unmount / dep change
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, load, ...deps]);

  useEffect(() => {
    if (!pollMs || !enabled) return undefined;
    const t = setInterval(() => {
      if (!document.hidden) load({ silent: true });
    }, pollMs);
    return () => clearInterval(t);
  }, [pollMs, enabled, load]);

  const mutate = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), []);

  return { ...state, reload: load, mutate };
}
