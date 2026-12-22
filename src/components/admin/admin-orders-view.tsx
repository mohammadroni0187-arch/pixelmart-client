"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
  Search,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import { DashboardErrorPanel } from "@/components/dashboard/dashboard-shell";
import { usePagedList } from "@/hooks/use-paged-list";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { fetchAdminOrders, type AdminOrder } from "@/lib/admin-management";

const PAGE_SIZE = 20;
const STATUS_OPTIONS = ["", "pending", "paid", "failed", "cancelled"] as const;

/**
 * Admin → Orders: the full order ledger with buyer identity, line items and
 * both status axes (fulfilment and payment).
 *
 * Reads GET /api/admin/orders, which batches the buyer join server-side and
 * projects only non-sensitive fields — no session, gateway or credential data
 * ever reaches the browser.
 */
export function AdminOrdersView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const list = usePagedList<AdminOrder>(
    ({ page, signal }) =>
      fetchAdminOrders({
        page,
        limit: PAGE_SIZE,
        search,
        status,
        signal,
      }),
    { key: `${search}:${status}` }
  );

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput.trim());
    list.setPage(1);
  };

  const isLoading = list.state.status === "loading";

  if (list.state.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load orders"
        message={list.state.message}
        onRetry={list.retry}
      />
    );
  }

  if (list.state.status === "loading") {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="rounded-2xl border bg-card p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-8 w-16 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-3 w-28 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-32 w-full animate-pulse rounded-2xl border bg-card"
          />
        ))}
      </div>
    );
  }

  const { rows: orders, pagination, page } = list.state;
  const paidOnPage = orders.filter((order) => order.paymentStatus === "paid");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Orders found"
          value={pagination.total}
          hint="Matching the current filters"
          icon={Package}
        />
        <DashboardStatCard
          label="Paid on this page"
          value={paidOnPage.length}
          hint={`Of ${orders.length} shown`}
          icon={Package}
          accent="success"
        />
        <DashboardStatCard
          label="Page"
          value={`${page}/${pagination.totalPages}`}
          hint={`${PAGE_SIZE} orders per page`}
          icon={Package}
          accent="primary"
        />
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4"
        onSubmit={applyFilters}
      >
        <div className="min-w-56 flex-1 space-y-1.5">
          <label htmlFor="admin-order-search" className="text-sm font-medium">
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="admin-order-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Order id, transaction id or buyer email"
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-order-status" className="text-sm font-medium">
            Order status
          </label>
          <select
            id="admin-order-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              list.setPage(1);
            }}
            className="h-9 rounded-lg border bg-background px-3 text-sm"
          >
            {STATUS_OPTIONS.map((value) => (
              <option key={value || "all"} value={value}>
                {value === "" ? "All statuses" : value}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" size="sm">
          <Search aria-hidden="true" />
          Apply
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={list.retry}
        >
          <RefreshCw aria-hidden="true" />
          Refresh
        </Button>
      </form>

      {orders.length === 0 ? (
        <DashboardEmptyState
          icon={Package}
          title="No orders match these filters"
          description="Clear the search box or pick a different status to see the rest of the order ledger."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setStatus("");
                list.setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const created = formatCartDate(order.createdAt);

            return (
              <li key={order._id}>
                <article className="rounded-2xl border bg-card p-5 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                          {order.tranId}
                        </Badge>
                        <OrderStatusBadge status={order.orderStatus} />
                        <OrderStatusBadge status={order.paymentStatus} />
                        {order.paymentProvider && (
                          <Badge variant="secondary">
                            {order.paymentProvider}
                          </Badge>
                        )}
                      </div>

                      <div className="mt-3 space-y-0.5">
                        <p className="text-sm font-medium">
                          {order.buyer.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.buyer.email}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold tabular-nums">
                        {formatCartPrice(order.totalAmount, order.currency)}
                      </p>
                      {created && (
                        <p className="text-xs text-muted-foreground">
                          {created}
                        </p>
                      )}
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 border-t pt-3.5">
                    {order.items.map((item) => (
                      <li
                        key={`${order._id}:${item.productId}`}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <Link
                          href={`/products/${encodeURIComponent(item.productId)}`}
                          className="truncate transition-colors hover:text-muted-foreground"
                        >
                          {item.title}
                        </Link>
                        <span className="shrink-0 text-muted-foreground tabular-nums">
                          {formatCartPrice(item.price, order.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Order pagination"
          className="flex items-center justify-between gap-4"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => list.setPage(page - 1)}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => list.setPage(page + 1)}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}
