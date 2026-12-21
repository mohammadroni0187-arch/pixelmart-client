"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChartLine,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ReceiptText,
  ShoppingBag,
  Wallet,
} from "lucide-react";

import { SellerErrorPanel } from "@/components/seller/seller-shell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";
import {
  fetchSellerSales,
  SellerAuthError,
  type SellerSalesResponse,
} from "@/lib/seller";

const PAGE_SIZE = 10;

type SalesResult =
  | { key: string; status: "success"; data: SellerSalesResponse }
  | { key: string; status: "error"; error: string };

function SalesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading sales" className="space-y-6">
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

export function SellerSalesView() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SalesResult | null>(null);

  const loginRedirect = `/login?redirect=${encodeURIComponent("/seller/sales")}`;
  const currentKey = user ? `${user.id}::sales::${page}::${attempt}` : null;

  useEffect(() => {
    if (!user || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchSellerSales({ page, limit: PAGE_SIZE }, controller.signal)
      .then((data) => {
        if (!active) return;
        if (
          data.sales.length === 0 &&
          data.pagination.total > 0 &&
          page > data.pagination.totalPages
        ) {
          setPage(Math.max(1, data.pagination.totalPages));
          return;
        }
        setResult({ key: currentKey, status: "success", data });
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
              : "Something went wrong while loading your sales.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, currentKey, page, router, loginRedirect]);

  if (result === null || result.key !== currentKey) {
    return <SalesSkeleton />;
  }

  if (result.status === "error") {
    return (
      <SellerErrorPanel
        title="Couldn't load your sales"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const { summary, sales, pagination } = result.data;
  const currency = summary.currency || "USD";
  const commissionPercent = 10;
  const sellerSharePercent = 90;

  return (
    <div className="space-y-6">
      <section aria-label="Sales summary">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Gross sales
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                <ReceiptText aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(summary.grossRevenue, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {summary.totalSales} {summary.totalSales === 1 ? "unit" : "units"}{" "}
              across {summary.totalOrders}{" "}
              {summary.totalOrders === 1 ? "order" : "orders"}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Marketplace commission
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                <ChartLine aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(summary.commission, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {commissionPercent}% of each sale
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Your earnings
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground ring-1 ring-primary/20">
                <Wallet aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCartPrice(summary.sellerEarnings, currency)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {sellerSharePercent}% of gross sales
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                Units sold
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                <ShoppingBag aria-hidden="true" className="size-4.5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              {summary.totalSales}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Paid sales only
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Sales history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every paid order item from your catalog with the{" "}
              {commissionPercent}% / {sellerSharePercent}% breakdown.
            </p>
          </div>
          <Link
            href="/seller/products"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View my products
          </Link>
        </div>

        {sales.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed bg-muted/20 px-5 py-12 text-center">
            <CircleDollarSign
              aria-hidden="true"
              className="mx-auto size-7 text-muted-foreground"
            />
            <p className="mt-3 text-sm font-medium">No sales yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              Once a buyer pays for one of your approved products, the sale and
              your 90% earnings will appear here.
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
              {sales.map((sale) => {
                const soldLabel = formatCartDate(sale.soldAt);
                return (
                  <li
                    key={`${sale.orderId}:${sale.productId}`}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <p className="truncate font-medium">{sale.title}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary">{sale.category}</Badge>
                        {soldLabel && <span>{soldLabel}</span>}
                        <span className="font-mono">{sale.tranId}</span>
                      </div>
                    </div>

                    <div className="grid shrink-0 grid-cols-3 gap-x-5 text-right text-sm sm:gap-x-7">
                      <div>
                        <p className="text-xs text-muted-foreground">Sale</p>
                        <p className="font-medium tabular-nums">
                          {formatCartPrice(sale.gross, sale.currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Fee ({commissionPercent}%)
                        </p>
                        <p className="font-medium tabular-nums">
                          −{formatCartPrice(sale.commission, sale.currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          You earn
                        </p>
                        <p className="font-semibold tabular-nums">
                          {formatCartPrice(sale.sellerEarnings, sale.currency)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Sales pagination"
                className="flex items-center justify-between gap-4 border-t pt-4"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  <ChevronLeft aria-hidden="true" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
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
