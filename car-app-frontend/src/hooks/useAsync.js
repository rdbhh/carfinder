import { useEffect, useState } from "react";

/**
 * Runs an async function whenever `key` changes and tracks its result.
 *
 *   const { data, loading, error, reload } = useAsync(() => getModelById(id), id);
 *
 * - `data` keeps the last successful result while a new request is loading,
 *   so lists don't flash empty while you type in a search box.
 * - `loading` is true until the request for the *current* key has finished.
 * - Responses that arrive after the key changed (or the page was left) are ignored.
 */
export function useAsync(asyncFn, key) {
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [attempt, setAttempt] = useState(0);
  const fullKey = `${key}#${attempt}`;

  useEffect(() => {
    let cancelled = false;

    asyncFn()
      .then((data) => {
        if (!cancelled) setResult({ key: fullKey, data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) setResult((prev) => ({ key: fullKey, data: prev.data, error: err.message }));
      });

    return () => {
      cancelled = true;
    };
    // asyncFn is recreated on every render on purpose; `fullKey` is what triggers a reload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const loading = result.key !== fullKey;

  return {
    data: result.data,
    loading,
    error: loading ? "" : result.error,
    reload: () => setAttempt((n) => n + 1),
  };
}
