"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";

type Query = Record<string, string | number | undefined>;

/**
 * Load a platform API resource. Keeps the last result on screen while a new one loads,
 * so lists do not flash when the search or page changes.
 */
export function useApi<T>(path: string, query: Query = {}) {
  const [version, setVersion] = useState(0);
  const key = `${path}?${new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]))}#${version}`;
  const [result, setResult] = useState<{ key: string; data?: T; error?: ApiError }>({ key: "" });

  useEffect(() => {
    let cancelled = false;
    api<T>(path, { query }).then(
      (data) => !cancelled && setResult({ key, data }),
      (error: ApiError) => !cancelled && setResult((previous) => ({ key, data: previous.data, error })),
    );
    return () => {
      cancelled = true;
    };
    // `key` captures path, query and version.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data: result.data, error: result.key === key ? result.error : undefined, loading: result.key !== key, reload };
}

/** Debounce a fast-changing value such as a search box. */
export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
