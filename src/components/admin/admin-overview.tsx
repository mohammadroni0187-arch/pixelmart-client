"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CircleDollarSign,
  ClipboardList,
  MessageSquare,
  Package,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  UserCheck,
  Users,
} from "lucide-react";

import { ProductImage } from "@/components/products/product-image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import { DashboardErrorPanel } from "@/components/dashboard/dashboard-shell";
import {
  AdminAuthError,
  AdminForbiddenError,
  fetchPendingProducts,
  fetchPendingSellerApplications,
  type AdminPendingProduct,
  type AdminSellerApplication,
} from "@/lib/admin";
import {
  fetchAdminStats,
  type AdminStatsResponse,
} from "@/lib/admin-management";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent("/admin")}`;
const PREVIEW_LIMIT = 4;

interface AdminOverviewData {
  products: AdminPendingProduct[];
  applications: AdminSellerApplication[];
  stats: AdminStatsResponse;
}

type AdminOverviewResult =
  | { key: string; status: "success"; data: AdminOverviewData }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

function formatShortMonth(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return monthKey;
  return new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    new Date(year, month - 1, 1)
  );
}

function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading admin overview" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-2xl border bg-card p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function AdminOverview() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isAdmin = user?.role === "admin";

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<AdminOverviewResult | null>(null);

  const currentKey =
    user && isAdmin ? `${user.id}::admin-overview::${attempt}` : null;

  useEffect(() => {
    if (!currentKey) return;

    const controller = new AbortController();
    let active = true;

    Promise.all([
      fetchPendingProducts(controller.signal),
      fetchPendingSellerApplications(controller.signal),
      fetchAdminStats(controller.signal),
    ])
      .then(([productsResponse, applicationsResponse, statsResponse]) => {
        if (!active) return;
        setResult({
          key: currentKey,
          status: "success",
          data: {
            products: productsResponse.products,
            applications: applicationsResponse.applications,
            stats: statsResponse,
          },
        });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;

        if (cause instanceof AdminAuthError) {
          router.replace(LOGIN_REDIRECT);
          return;
        }

        if (cause instanceof AdminForbiddenError) {
          setResult({
            key: currentKey,
            status: "forbidden",
            error: cause.message,
          });
          return;
        }

        setResult({
          key: currentKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Something went wrong while loading the admin overview.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [currentKey, router]);

  if (!user || !isAdmin) {
    return <OverviewSkeleton />;
  }

  if (result === null || result.key !== currentKey) {
    return <OverviewSkeleton />;
  }

  if (result.status === "forbidden") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <ShieldAlert
          aria-hidden="true"
          className="mx-auto size-8 text-muted-foreground"
        />
        <h2 className="mt-4 text-xl font-semibold">Admin access only</h2>
        <p className="mt-2 text-sm text-muted-foreground">{result.error}</p>
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load the admin overview"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const { products, applications, stats } = result.data;
  const { overview, charts } = stats;
  const productPreview = products.slice(0, PREVIEW_LIMIT);
  const applicationPreview = applications.slice(0, PREVIEW_LIMIT);

  const months = charts.months.slice(-12);
  const maxRevenueCents = Math.max(
    1,
    ...months.map((m) => charts.monthlyRevenueCents[m] ?? 0)
  );
  const maxRegistrations = Math.max(
    1,
    ...months.map((m) => charts.monthlyRegistrations[m] ?? 0)
  );
  const maxCategoryCount = Math.max(
    1,
    ...charts.categoryDistribution.map((c) => c.count)
  );

  return (
    <div className="space-y-8">
      {/* Platform Analytics KPIs */}
      <section aria-label="Platform analytics">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Platform analytics
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Aggregated live from MongoDB across users, products, verified orders and reviews.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAttempt((value) => value + 1)}
          >
            <RefreshCw aria-hidden="true" />
            Refresh
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <DashboardStatCard
            label="Verified gross revenue"
            value={formatCartPrice(overview.verifiedGrossRevenue, overview.currency)}
            hint={`Platform fee (10%): ${formatCartPrice(overview.commission, overview.currency)}`}
            icon={CircleDollarSign}
            accent="primary"
          />
          <DashboardStatCard
            label="Paid orders"
            value={overview.paidOrders}
            hint={`${overview.totalOrders} total · ${overview.pendingOrders} pending`}
            icon={ShoppingBag}
            accent="success"
          />
          <DashboardStatCard
            label="Total users"
            value={overview.totalUsers}
            hint={`${overview.totalBuyers} buyers · ${overview.totalSellers} sellers · ${overview.totalAdmins} admins`}
            icon={Users}
          />
          <DashboardStatCard
            label="Approved products"
            value={overview.approvedProducts}
            hint={`${overview.pendingApprovals} pending · ${overview.rejectedProducts} rejected`}
            icon={Package}
            accent={overview.pendingApprovals > 0 ? "warning" : "default"}
          />
          <DashboardStatCard
            label="Reviews"
            value={overview.totalReviews}
            hint={
              overview.totalReviews > 0
                ? `${overview.averageRating.toFixed(1)} avg · ${overview.removedReviews} removed`
                : "No reviews yet"
            }
            icon={MessageSquare}
          />
        </div>
      </section>

      {/* Analytics Charts */}
      <section aria-label="Marketplace trends" className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">Monthly verified revenue</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Gross USD from paid orders over the last {months.length} months
              </p>
            </div>
            <BarChart3 aria-hidden="true" className="size-4 text-muted-foreground" />
          </div>

          <div
            role="img"
            aria-label="Bar chart of monthly verified revenue"
            className="mt-6 flex h-44 items-end gap-1.5 border-b pb-2"
          >
            {months.map((month) => {
              const cents = charts.monthlyRevenueCents[month] ?? 0;
              const ordersCount = charts.monthlyOrders[month] ?? 0;
              const heightPct =
                cents > 0 ? Math.max(8, Math.round((cents / maxRevenueCents) * 100)) : 3;
              return (
                <div
                  key={month}
                  title={`${month}: ${formatCartPrice(cents / 100, overview.currency)} (${ordersCount} paid orders)`}
                  className="group flex flex-1 flex-col items-center justify-end gap-1.5 h-full"
                >
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <span
                      style={{ height: `${heightPct}%` }}
                      className={
                        cents > 0
                          ? "w-full max-w-7 rounded-t-md bg-primary/85 transition-colors group-hover:bg-primary"
                          : "w-full max-w-7 rounded-t-md bg-muted"
                      }
                    />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {formatShortMonth(month)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">
                Registrations &amp; top categories
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                New accounts by month and approved product breakdown
              </p>
            </div>
            <Users aria-hidden="true" className="size-4 text-muted-foreground" />
          </div>

          <div
            role="img"
            aria-label="Bar chart of monthly user registrations"
            className="mt-6 flex h-24 items-end gap-1.5 border-b pb-2"
          >
            {months.map((month) => {
              const count = charts.monthlyRegistrations[month] ?? 0;
              const heightPct =
                count > 0 ? Math.max(10, Math.round((count / maxRegistrations) * 100)) : 4;
              return (
                <div
                  key={month}
                  title={`${month}: ${count} new user${count === 1 ? "" : "s"}`}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
                >
                  <div className="flex w-full flex-1 items-end justify-center">
                    <span
                      style={{ height: `${heightPct}%` }}
                      className={
                        count > 0
                          ? "w-full max-w-7 rounded-t-md bg-emerald-500/80 transition-colors group-hover:bg-emerald-500"
                          : "w-full max-w-7 rounded-t-md bg-muted"
                      }
                    />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {formatShortMonth(month)}
                  </span>
                </div>
              );
            })}
          </div>

          {charts.categoryDistribution.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {charts.categoryDistribution.slice(0, 4).map((row) => {
                const widthPct = Math.max(
                  6,
                  Math.round((row.count / maxCategoryCount) * 100)
                );
                return (
                  <li key={row.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-medium">{row.category}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-primary/75"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">
              No approved product categories yet.
            </p>
          )}
        </div>
      </section>

      {/* Review Queue */}
      <section aria-label="Pending review queue" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Review queue
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {products.length} pending product{products.length === 1 ? "" : "s"} and{" "}
              {applications.length} seller application{applications.length === 1 ? "" : "s"} waiting.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/users"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Manage users
            </Link>
            <Link
              href="/admin/orders"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View orders
            </Link>
            <Link
              href="/admin/payments"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View payments
            </Link>
            <Link
              href="/admin/reviews"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Moderate reviews
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardList aria-hidden="true" className="size-4 text-muted-foreground" />
                <h3 className="text-base font-semibold">Pending products</h3>
              </div>
              <Link
                href="/admin/products"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Review products
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            {productPreview.length === 0 ? (
              <DashboardEmptyState
                className="mt-5"
                icon={PackageCheck}
                title="No pending products"
                description="Every submitted product has been reviewed. New submissions will appear here automatically."
              />
            ) : (
              <ul className="mt-4 divide-y border-t">
                {productPreview.map((product) => {
                  const createdLabel = formatCartDate(
                    product.createdAt ?? product.updatedAt ?? ""
                  );
                  return (
                    <li
                      key={product._id}
                      className="flex flex-wrap items-start justify-between gap-3 py-3.5"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <ProductImage
                          variant="compact"
                          image={product.image}
                          category={product.category}
                          alt={`${product.title} thumbnail`}
                          decorative
                          className="size-11 rounded-xl text-sm"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="truncate text-sm font-medium">
                            {product.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="secondary">{product.category}</Badge>
                            {createdLabel && <span>Submitted {createdLabel}</span>}
                          </div>
                          <p className="truncate font-mono text-[11px] text-muted-foreground">
                            Seller {product.sellerId}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatCartPrice(
                          product.price,
                          product.currency || "USD"
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserCheck aria-hidden="true" className="size-4 text-muted-foreground" />
                <h3 className="text-base font-semibold">Seller applications</h3>
              </div>
              <Link
                href="/admin/seller-applications"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Review applications
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            {applicationPreview.length === 0 ? (
              <DashboardEmptyState
                className="mt-5"
                icon={BadgeCheck}
                title="No pending applications"
                description="There are no seller applications waiting for review right now."
              />
            ) : (
              <ul className="mt-4 divide-y border-t">
                {applicationPreview.map((application) => {
                  const createdLabel = formatCartDate(
                    application.createdAt ?? application.updatedAt ?? ""
                  );
                  return (
                    <li key={application._id} className="space-y-1 py-3.5">
                      <p className="truncate text-sm font-medium">
                        {application.storeName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {application.name} · {application.email}
                      </p>
                      {createdLabel && (
                        <p className="text-xs text-muted-foreground">
                          Applied {createdLabel}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
