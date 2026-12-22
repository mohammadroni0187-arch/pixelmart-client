"use client";

import { useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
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
import {
  fetchAdminPayments,
  type AdminPayment,
} from "@/lib/admin-management";

const PAGE_SIZE = 20;
const STATUS_OPTIONS = ["", "paid", "failed", "cancelled"] as const;

function riskBadgeClass(risk: string | null): string | null {
  if (!risk) return null;
  const normalised = risk.toLowerCase();
  if (normalised === "high" || normalised === "elevated") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }
  if (normalised === "medium" || normalised === "moderate") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }
  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
}

/**
 * Admin → Payments: the settled gateway transactions behind the orders.
 *
 * Reads GET /api/admin/payments, which returns non-sensitive gateway
 * metadata only (provider, card brand, validation timestamp) — never a
 * secret, key or raw webhook payload. Search covers the transaction id and
 * the gateway's own session/validation ids.
 */
export function AdminPaymentsView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const list = usePagedList<AdminPayment>(
    ({ page, signal }) =>
      fetchAdminPayments({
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
        title="Couldn't load payments"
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
            className="h-28 w-full animate-pulse rounded-2xl border bg-card"
          />
        ))}
      </div>
    );
  }

  const { rows: payments, pagination, page } = list.state;

  const paidTotal = payments
    .filter((payment) => payment.paymentStatus === "paid")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const paidCurrency =
    payments.find((payment) => payment.paymentStatus === "paid")?.currency ??
    "USD";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Transactions found"
          value={pagination.total}
          hint="Matching the current filters"
          icon={CreditCard}
        />
        <DashboardStatCard
          label="Captured on this page"
          value={formatCartPrice(paidTotal, paidCurrency)}
          hint="Paid transactions shown"
          icon={CreditCard}
          accent="success"
        />
        <DashboardStatCard
          label="Page"
          value={`${page}/${pagination.totalPages}`}
          hint={`${PAGE_SIZE} transactions per page`}
          icon={CreditCard}
          accent="primary"
        />
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4"
        onSubmit={applyFilters}
      >
        <div className="min-w-56 flex-1 space-y-1.5">
          <label
            htmlFor="admin-payment-search"
            className="text-sm font-medium"
          >
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="admin-payment-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Transaction, session or validation id"
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-payment-status"
            className="text-sm font-medium"
          >
            Payment status
          </label>
          <select
            id="admin-payment-status"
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

      {payments.length === 0 ? (
        <DashboardEmptyState
          icon={CreditCard}
          title="No transactions match these filters"
          description="Only settled payments (paid, failed or cancelled) appear here. Clear the filters to see the whole ledger."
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
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-xs">
          <table className="w-full min-w-[52rem] text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-4 py-3">
                  Transaction
                </th>
                <th scope="col" className="px-4 py-3">
                  Buyer
                </th>
                <th scope="col" className="px-4 py-3">
                  Gateway
                </th>
                <th scope="col" className="px-4 py-3">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => {
                const riskClass = riskBadgeClass(payment.riskLevel);
                const created = formatCartDate(payment.createdAt);

                return (
                  <tr
                    key={`${payment.orderId}:${payment.transactionId}`}
                    className="border-b last:border-b-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <p className="truncate font-mono text-xs">
                        {payment.transactionId}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {payment.method && (
                          <Badge variant="secondary">{payment.method}</Badge>
                        )}
                        {riskClass && payment.riskLevel && (
                          <Badge variant="outline" className={riskClass}>
                            risk {payment.riskLevel}
                          </Badge>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <p className="truncate font-medium">
                        {payment.buyer.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {payment.buyer.email}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <Badge variant="outline" className="uppercase">
                        {payment.gateway}
                      </Badge>
                    </td>

                    <td className="px-4 py-3 font-medium tabular-nums">
                      {formatCartPrice(payment.amount, payment.currency)}
                    </td>

                    <td className="px-4 py-3">
                      <OrderStatusBadge status={payment.paymentStatus} />
                    </td>

                    <td className="px-4 py-3 text-muted-foreground">
                      {created ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Payment pagination"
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
