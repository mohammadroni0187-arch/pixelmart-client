"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  ChartLine,
  CircleDollarSign,
  Clock3,
  Package,
  Plus,
  ReceiptText,
  ShoppingBag,
} from "lucide-react";

import {
  SellerErrorPanel,
} from "@/components/seller/seller-shell";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";
import {
  fetchSellerDashboard,
  SellerAuthError,
  type SellerDashboardResponse,
} from "@/lib/seller";
import { cn } from "@/lib/utils";

type DashboardResult =
  | { key: string; status: "success"; data: SellerDashboardResponse }
  | { key: string; status: "error"; error: string };

function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading overview" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-2xl border bg-card p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <Skeleton className="h-56 w-full rounded-2xl" />
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "default",
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: typeof Package;
  accent?: "default" | "success" | "warning" | "primary";
}) {
  const accentClasses = {
    default: "bg-muted text-foreground ring-border",
    success: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
    warning: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
    primary: "bg-primary text-primary-foreground ring-primary/20",
  } as const;

  return (
    <div className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/5 p-5 shadow-lg shadow-indigo-950/10 dark:shadow-indigo-950/25">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg ring-1",
            accentClasses[accent]
          )}
        >
          <Icon aria-hidden="true" className="size-4.5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function SellerOverview() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<DashboardResult | null>(null);

  const currentKey = user ? `${user.id}::overview::${attempt}` : null;

  useEffect(() => {
    if (!user || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchSellerDashboard(controller.signal)
      .then((data) => {
        if (!active) return;
        setResult({ key: currentKey, status: "success", data });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof SellerAuthError) {
          router.replace(`/login?redirect=${encodeURIComponent("/seller")}`);
          return;
        }
        setResult({
          key: currentKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Something went wrong while loading your dashboard.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, currentKey, router]);

  if (result === null || result.key !== currentKey) {
    return <OverviewSkeleton />;
  }

  if (result.status === "error") {
    return (
      <SellerErrorPanel
        title="Couldn't load your dashboard"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const { overview, recentSales, monthlySales, bestSellingProducts } = result.data;
  const currency = overview.currency || "USD";
  const commissionPercent = Math.round(overview.commissionRate * 100);
  const sellerSharePercent = Math.round(overview.sellerShareRate * 100);
  const maxMonthlyGross = Math.max(
    0,
    ...monthlySales.map((month) => month.grossRevenue)
  );

  return (
    <div className="space-y-6">
      <section aria-label="Seller overview stats">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Total products"
            value={overview.totalProducts}
            hint={`${overview.rejectedProducts} rejected`}
            icon={Package}
          />
          <StatCard
            label="Approved products"
            value={overview.approvedProducts}
            hint="Live on the marketplace"
            icon={BadgeCheck}
            accent="success"
          />
          <StatCard
            label="Pending products"
            value={overview.pendingProducts}
            hint="Waiting for admin review"
            icon={Clock3}
            accent="warning"
          />
          <StatCard
            label="Total sales"
            value={overview.totalSales}
            hint={`${overview.totalOrders} paid ${overview.totalOrders === 1 ? "order" : "orders"}`}
            icon={ShoppingBag}
          />
          <StatCard
            label="Seller earnings"
            value={formatCartPrice(overview.sellerEarnings, currency)}
            hint={`${sellerSharePercent}% of ${formatCartPrice(overview.grossRevenue, currency)} gross`}
            icon={CircleDollarSign}
            accent="primary"
          />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Monthly sales &amp; earnings</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Paid order data for the latest 12 months.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" />Gross sales</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-emerald-500" />Your earnings</span>
            </div>
          </div>
          <div
            role="img"
            aria-label={`Monthly sales and seller earnings chart, with ${monthlySales.reduce((sum, month) => sum + month.units, 0)} paid product sales in the last 12 months.`}
            className="mt-6 grid h-48 grid-cols-12 items-end gap-2 border-b pb-2"
          >
            {monthlySales.map((month) => {
              const grossHeight = maxMonthlyGross
                ? Math.max(2, (month.grossRevenue / maxMonthlyGross) * 100)
                : 0;
              const earningsHeight = maxMonthlyGross
                ? Math.max(2, (month.sellerEarnings / maxMonthlyGross) * 100)
                : 0;
              const label = new Intl.DateTimeFormat("en-US", {
                month: "short",
                timeZone: "UTC",
              }).format(new Date(`${month.month}-01T00:00:00Z`));
              return (
                <div key={month.month} className="flex h-full min-w-0 flex-col justify-end">
                  <div className="flex h-[calc(100%-1.25rem)] items-end justify-center gap-0.5">
                    <div
                      title={`${label}: ${formatCartPrice(month.grossRevenue, currency)} gross`}
                      className="w-1/3 rounded-t bg-primary/80"
                      style={{ height: `${grossHeight}%` }}
                    />
                    <div
                      title={`${label}: ${formatCartPrice(month.sellerEarnings, currency)} earned`}
                      className="w-1/3 rounded-t bg-emerald-500/80"
                      style={{ height: `${earningsHeight}%` }}
                    />
                  </div>
                  <span className="mt-1 truncate text-center text-[10px] text-muted-foreground">{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-xs">
          <h2 className="text-lg font-semibold">Best-selling products</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ranked by confirmed paid units.</p>
          {bestSellingProducts.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed bg-muted/20 p-5 text-center text-sm text-muted-foreground">
              Products with paid sales will appear here.
            </p>
          ) : (
            <ol className="mt-4 divide-y border-t">
              {bestSellingProducts.map((product, index) => (
                <li key={product.productId} className="flex items-center gap-3 py-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.title}</p>
                    <p className="text-xs text-muted-foreground">{product.category} · {product.units} sold</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{formatCartPrice(product.sellerEarnings, currency)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Revenue breakdown</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Based on your paid orders. PixelMart keeps a {commissionPercent}%
                commission; you earn {sellerSharePercent}%.
              </p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
              <ReceiptText aria-hidden="true" className="size-5" />
            </span>
          </div>

          <dl className="mt-5 space-y-3 border-t pt-5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Gross sales</dt>
              <dd className="font-medium tabular-nums">
                {formatCartPrice(overview.grossRevenue, currency)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">
                Marketplace commission ({commissionPercent}%)
              </dt>
              <dd className="font-medium tabular-nums">
                −{formatCartPrice(overview.commission, currency)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t pt-3 text-base font-semibold">
              <dt>Your earnings ({sellerSharePercent}%)</dt>
              <dd className="tabular-nums">
                {formatCartPrice(overview.sellerEarnings, currency)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/seller/products/new"
              className={buttonVariants({ variant: "default" })}
            >
              <Plus aria-hidden="true" />
              Add new product
            </Link>
            <Link
              href="/seller/products"
              className={buttonVariants({ variant: "outline" })}
            >
              My products
            </Link>
            <Link
              href="/seller/sales"
              className={buttonVariants({ variant: "outline" })}
            >
              <ChartLine aria-hidden="true" />
              Sales &amp; earnings
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Recent sales</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your latest paid orders, newest first.
              </p>
            </div>
            {recentSales.length > 0 && (
              <Link
                href="/seller/sales"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                View all
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </div>

          {recentSales.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed bg-muted/20 px-5 py-10 text-center">
              <ShoppingBag
                aria-hidden="true"
                className="mx-auto size-7 text-muted-foreground"
              />
              <p className="mt-3 text-sm font-medium">No sales yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                Sales will appear here as soon as a buyer pays for one of your
                approved products.
              </p>
              {overview.approvedProducts === 0 && (
                <Link
                  href="/seller/products/new"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "mt-4",
                  })}
                >
                  Submit your first product
                </Link>
              )}
            </div>
          ) : (
            <ul className="mt-5 divide-y border-t">
              {recentSales.map((sale) => {
                const soldLabel = formatCartDate(sale.soldAt);
                return (
                  <li
                    key={`${sale.orderId}:${sale.productId}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium">{sale.title}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary">{sale.category}</Badge>
                        {soldLabel && <span>{soldLabel}</span>}
                        <span className="font-mono">{sale.tranId}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">
                        {formatCartPrice(sale.sellerEarnings, sale.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {formatCartPrice(sale.gross, sale.currency)} sale
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
