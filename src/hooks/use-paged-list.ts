"use client";

import { useEffect, useRef, useState } from "react";

import type { AdminPage } from "@/lib/admin-management";

/**
 * Shared state machine for the paginated admin tables (users, orders,
 * payments, reviews).
 *
 * The state carries a `key` built from the active filters, the page and a
 * retry counter. A payload whose key does not match the key the UI currently
 * expects is rendered as loading instead — so changing a filter never flashes
 * stale rows from the previous query, and a late response can never overwrite
 * a newer one. Every `setState` happens inside an async callback (or an event
 * handler), never synchronously in an effect.
 */
export type PagedState<T> =
  | { key: string; status: "loading" }
  | { key: string; status: "error"; message: string }
  | {
      key: string;
      status: "ready";
      rows: T[];
      total: number;
      page: number;
      totalPages: number;
    };

export interface PagedResult<T> {
  state: PagedState<T>;
  page: number;
  setPage: (page: number) => void;
  /** Re-runs the current query (keeps the page). */
  retry: () => void;
}

export function usePagedList<T>(
  load: (args: { page: number; signal: AbortSignal }) => Promise<AdminPage<T>>,
  options: { key?: string; initialPage?: number } = {}
): PagedResult<T> {
  const filterKey = options.key ?? "";
  const initialPage = options.initialPage ?? 1;

  const [page, setPageState] = useState(initialPage);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<PagedState<T>>({
    key: "",
    status: "loading",
  });

  // Keep the latest loader in a ref so the effect below can stay dependent on
  // stable values only (an inline arrow would otherwise change every render).
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  const activeKey = `${filterKey}:${page}:${attempt}`;

  useEffect(() => {
    const key = `${filterKey}:${page}:${attempt}`;
    const controller = new AbortController();

    loadRef
      .current({ page, signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "ready",
          rows: data.rows,
          total: data.pagination.total,
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          message: error instanceof Error ? error.message : "Request failed.",
        });
      });

    return () => controller.abort();
  }, [filterKey, page, attempt]);

  const view: PagedState<T> =
    state.key === activeKey ? state : { key: activeKey, status: "loading" };

  return {
    state: view,
    page,
    setPage: (next: number) => setPageState(Math.max(1, next)),
    retry: () => setAttempt((value) => value + 1),
  };
}
