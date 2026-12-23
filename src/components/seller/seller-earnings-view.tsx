"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  LineChart,
  ReceiptText,
  TrendingUp,
} from "lucide-react";

import { SellerErrorPanel } from "@/components/seller/seller-shell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";
import {
  fetchSellerDashboard,
  fetchSellerSales,
  SellerAuthError,
  type SellerDashboardResponse,
  type SellerSalesResponse,
} from "@/lib/seller";

const PAGE_SIZE = 10;

type EarningsResult =
  | {
      key: string;
      status: "success";
      dashboard: SellerDashboardResponse;
      sales: SellerSalesResponse;
    }
  | { key: string; status: "error"; error: string };

function EarningsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading earnings" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border bg-card p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-24" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border bg-card p-5">
        <Skeleton className="h-5 w-48" />
        <div className="mt-5 flex h-40 items-end gap-3">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="w-full rounded-t-md" style={{ height: `${30 + i * 9}%` }} />
          ))}
        </div>
      </div>
      <div className="rounded-2xl border bg-card p-5">
        <Skeleton className="h-5 w-40" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Earnings page: total earnings, the fixed 10% / 90% split, a monthly
 * earnings chart and a paginated earnings history. Every figure comes from
 * `GET /api/seller/dashboard` and `GET /api/seller/sales`, which aggregate
 * paid order items in MongoDB — nothing here is computed from dummy data.
 */
export function SellerEarningsView() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<EarningsResult | null>(null);

  const loginRedirect = `/login?redirect=${encodeURIComponent("/seller/earnings")}`;
  const currentKey = user ? `${user.id}::earnings::${page}::${attempt}` : null;

  useEffect(() => {
    if (!user || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    Promise.all([
      fetchSellerDashboard(controller.signal),
      fetchSellerSales({ page, limit: PAGE_SIZE }, controller.signal),
    ])
      .then(([dashboard, sales]) => {
        if (!active) return;
        if (
          sales.sales.length === 0 &&
          sales.pagination.total > 0 &&
          page > sales.pagination.totalPages
        ) {
          setPage(Math.max(1, sales.pagination.totalPages));
          return;
        }
        setResult({ key: currentKey, status: "success", dashboard, sales });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof SellerAuthError) {
          router.replace(loginRedirect);
          return;
        }
        setResult({
          key: currentKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Something went wrong while loading your earnings.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, currentKey, page, router, loginRedirect]);

  if (result === null || result.key !== currentKey) {
    return <EarningsSkeleton />;
  }

  if (result.status === "error") {
    return (
      <SellerErrorPanel
        title="Couldn't load your earnings"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const { dashboard, sales } = result;
  const { overview, monthlySales } = dashboard;
  const currency = overview.currency || "USD";
  const commissionPercent = Math.round(overview.commissionRate * 100) || 10;
  const sellerSharePercent = Math.round(overview.sellerShareRate * 100) || 90;

  const chartMonths = monthlySales.slice(-12);
  const maxMonthEarnings = Math.max(
    1,
    ...chartMonths.map((month) => month.sellerEarnings)
  );
  const averagePerSale =
    overview.totalSales > 0 ? overview.sellerEarnings / overview.totalSales : 0;

  return (
    <div className="space-y-6">
      <section aria-label="Earnings summary">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Total earnings
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground ring-1 ring-primary/20">
                <Banknote aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(overview.sellerEarnings, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {sellerSharePercent}% of gross sales, all time
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Platform commission
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                <ReceiptText aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(overview.commission, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {commissionPercent}% marketplace fee
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Gross revenue
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                <TrendingUp aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(overview.grossRevenue, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {overview.totalSales}{" "}
              {overview.totalSales === 1 ? "unit" : "units"} sold
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Average per sale
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                <LineChart aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(averagePerSale, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Net of the {commissionPercent}% fee
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Monthly earnings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your {sellerSharePercent}% share of paid sales, last{" "}
              {chartMonths.length} {chartMonths.length === 1 ? "month" : "months"}.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
            <span className="size-2.5 rounded-sm bg-primary" />
            Seller earnings
          </span>
        </div>

        {chartMonths.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed bg-muted/20 px-5 py-10 text-center">
            <LineChart
              aria-hidden="true"
              className="mx-auto size-7 text-muted-foreground"
            />
            <p className="mt-3 text-sm font-medium">No earnings yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              Once buyers pay for your approved products, your monthly earnings
              will appear here.
            </p>
          </div>
        ) : (
          <div
            aria-label="Monthly seller earnings bar chart"
            className="mt-6 flex h-44 items-end gap-2 sm:gap-3"
          >
            {chartMonths.map((month) => {
              const height = Math.max(
                6,
                Math.round((month.sellerEarnings / maxMonthEarnings) * 100)
              );
              return (
                <div
                  key={month.month}
                  className="group flex min-w-0 flex-1 flex-col items-center gap-2"
                >
                  <span className="text-[10px] font-medium tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                    {formatCartPrice(month.sellerEarnings, currency)}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-primary/85 transition-colors group-hover:bg-primary"
                    style={{ height: `${height}%` }}
                    title={`${month.month}: ${formatCartPrice(month.sellerEarnings, currency)}`}
                  />
                  <span className="w-full truncate text-center text-[10px] text-muted-foreground">
                    {month.month}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Earnings history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every paid sale with the {commissionPercent}% /{" "}
              {sellerSharePercent}% split, newest first.
            </p>
          </div>
          <Link
            href="/seller/sales"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Full sales ledger
          </Link>
        </div>

        {sales.sales.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed bg-muted/20 px-5 py-12 text-center">
            <CircleDollarSign
              aria-hidden="true"
              className="mx-auto size-7 text-muted-foreground"
            />
            <p className="mt-3 text-sm font-medium">No earnings yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              Your 90% share of each paid sale will be listed here as soon as a
              buyer checks out.
            </p>
            <Link
              href="/seller/products/new"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "mt-4",
              })}
            >
              Add a product
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-5 divide-y border-t">
              {sales.sales.map((sale) => (
                <li
                  key={`${sale.orderId}:${sale.productId}`}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <p className="truncate font-medium">{sale.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary">{sale.category}</Badge>
                      {formatCartDate(sale.soldAt) && (
                        <span>{formatCartDate(sale.soldAt)}</span>
                      )}
                      <span className="font-mono">{sale.tranId}</span>
                    </div>
                  </div>

                  <div className="grid shrink-0 grid-cols-3 gap-x-5 text-right text-sm sm:gap-x-7">
                    <div>
                      <p className="text-xs text-muted-foreground">Gross</p>
                      <p className="font-medium tabular-nums">
                        {formatCartPrice(sale.gross, sale.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Fee</p>
                      <p className="font-medium tabular-nums">
                        −{formatCartPrice(sale.commission, sale.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Earnings</p>
                      <p className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatCartPrice(sale.sellerEarnings, sale.currency)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {sales.pagination.totalPages > 1 && (
              <nav
                aria-label="Earnings pagination"
                className="flex items-center justify-between gap-4 border-t pt-4"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={sales.pagination.page <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  <ChevronLeft aria-hidden="true" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {sales.pagination.page} of {sales.pagination.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={sales.pagination.page >= sales.pagination.totalPages}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" />
                </Button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
