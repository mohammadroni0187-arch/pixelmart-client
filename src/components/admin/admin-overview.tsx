"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  Inbox,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  UserCheck,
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
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent("/admin")}`;
const PREVIEW_LIMIT = 4;

interface AdminOverviewData {
  products: AdminPendingProduct[];
  applications: AdminSellerApplication[];
}

type AdminOverviewResult =
  | { key: string; status: "success"; data: AdminOverviewData }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading admin overview" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border bg-card p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-32" />
          </div>
        ))}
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
    ])
      .then(([productsResponse, applicationsResponse]) => {
        if (!active) return;
        setResult({
          key: currentKey,
          status: "success",
          data: {
            products: productsResponse.products,
            applications: applicationsResponse.applications,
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
        title="Couldn't load the review queue"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const { products, applications } = result.data;
  const queueTotal = products.length + applications.length;
  const productPreview = products.slice(0, PREVIEW_LIMIT);
  const applicationPreview = applications.slice(0, PREVIEW_LIMIT);

  return (
    <div className="space-y-6">
      <section aria-label="Admin review queue stats">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <DashboardStatCard
            label="Pending products"
            value={products.length}
            hint="Submissions awaiting product review"
            icon={ClipboardList}
            accent={products.length > 0 ? "warning" : "default"}
          />
          <DashboardStatCard
            label="Seller applications"
            value={applications.length}
            hint="Applicants awaiting role review"
            icon={UserCheck}
            accent={applications.length > 0 ? "warning" : "default"}
          />
          <DashboardStatCard
            label="Total in queue"
            value={queueTotal}
            hint={
              queueTotal === 0
                ? "All caught up"
                : "Items needing an admin decision"
            }
            icon={Inbox}
            accent={queueTotal === 0 ? "success" : "primary"}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Review queue
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Preview the latest pending work, then open a section to approve or
            reject items.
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

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">Pending products</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Newest product submissions from sellers.
              </p>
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
            <div>
              <h3 className="text-base font-semibold">Seller applications</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Buyers requesting to open a seller store.
              </p>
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
    </div>
  );
}
