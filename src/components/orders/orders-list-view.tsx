"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import {
  fetchOrders,
  OrderAuthError,
  OrderForbiddenError,
  type OrdersResponse,
} from "@/lib/orders";
import { isAbortError } from "@/lib/products";

type OrdersResult =
  | { key: string; status: "success"; data: OrdersResponse }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

function OrdersListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading orders" className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl border bg-card p-5 space-y-3">
          <div className="flex justify-between">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <Skeleton className="h-4 w-64" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-8 w-28 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Buyer order history list. `basePath` lets the Buyer dashboard reuse this
 * view under /buyer/orders while the public /orders page keeps its default.
 */
export function OrdersListView({
  basePath = "/orders",
}: {
  basePath?: string;
} = {}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OrdersResult | null>(null);

  const user = session?.user;
  const signedIn = user != null;
  const isBuyer = user?.role === "buyer";
  const loginRedirect = `/login?redirect=${encodeURIComponent(basePath)}`;
  const currentKey = user && isBuyer ? `${user.id}::${page}::${attempt}` : null;

  useEffect(() => {
    if (!isPending && !signedIn) {
      router.replace(loginRedirect);
    }
  }, [isPending, signedIn, router, loginRedirect]);

  useEffect(() => {
    if (isPending || !signedIn || !isBuyer || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchOrders(page, 10, controller.signal)
      .then((data) => {
        if (!active) return;
        setResult({ key: currentKey, status: "success", data });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof OrderAuthError) {
          router.replace(loginRedirect);
          return;
        }
        if (cause instanceof OrderForbiddenError) {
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
              : "Something went wrong while loading your orders.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, signedIn, isBuyer, currentKey, page, router, loginRedirect]);

  if (isPending || !signedIn) {
    return <OrdersListSkeleton />;
  }

  if (!isBuyer || (result?.key === currentKey && result.status === "forbidden")) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShieldAlert aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Buyer access only
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Only buyer accounts can view order history. Your current role is{" "}
              <span className="font-medium text-foreground">{user.role}</span>.
            </p>
          </div>
          <Link href="/products" className={buttonVariants({ variant: "default" })}>
            Explore products
          </Link>
        </div>
      </div>
    );
  }

  const loading = result === null || result.key !== currentKey;
  const activeResult = result?.key === currentKey ? result : null;

  if (activeResult?.status === "error") {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Couldn&apos;t load orders
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {activeResult.error}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setAttempt((v) => v + 1)}
          >
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (loading || activeResult?.status !== "success") {
    return <OrdersListSkeleton />;
  }

  const { orders, pagination } = activeResult.data;

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Package aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Orders you start from checkout will appear here.
            </p>
          </div>
          <Link
            href="/products"
            className={buttonVariants({ variant: "default", className: "mt-2" })}
          >
            Explore products
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const createdLabel = formatCartDate(order.createdAt);

        return (
          <article
            key={order._id}
            className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {order.tranId}
                </span>
                <OrderStatusBadge status={order.orderStatus} />
              </div>
              <p className="font-medium text-foreground">
                {order.items.length === 1
                  ? order.items[0]?.title
                  : `${order.items.length} products`}
              </p>
              {createdLabel && (
                <p className="text-xs text-muted-foreground">
                  Placed {createdLabel}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
              <span className="text-lg font-semibold tabular-nums">
                {formatCartPrice(order.totalAmount, order.currency)}
              </span>
              <Link
                href={`${basePath}/${encodeURIComponent(order._id)}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View details
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </article>
        );
      })}

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Orders pagination"
          className="flex items-center justify-between gap-4 pt-2"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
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
            onClick={() => setPage((p) => p + 1)}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}
