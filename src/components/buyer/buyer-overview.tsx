"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Download,
  FolderDown,
  LoaderCircle,
  ReceiptText,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  Star,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import {
  DashboardErrorPanel,
  DashboardNotice,
} from "@/components/dashboard/dashboard-shell";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { authClient } from "@/lib/auth-client";
import {
  type PurchasedItem,
  fetchAllBuyerOrders,
  getBuyerStats,
  getPurchasedItems,
} from "@/lib/buyer";
import {
  CartAuthError,
  CartForbiddenError,
  fetchCart,
  formatCartDate,
  formatCartPrice,
  type CartResponse,
} from "@/lib/cart";
import {
  BuyerDashboardError,
  fetchBuyerDashboard,
  type BuyerDashboardResponse,
} from "@/lib/buyer-dashboard";
import {
  downloadOrderProduct,
  OrderAuthError,
  OrderForbiddenError,
  type Order,
} from "@/lib/orders";
import { isAbortError } from "@/lib/products";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent("/buyer")}`;
const RECENT_ORDER_LIMIT = 5;
const DOWNLOAD_PREVIEW_LIMIT = 4;

interface OverviewData {
  orders: Order[];
  cart: CartResponse;
  /** Aggregated stats from GET /api/buyer/dashboard (downloads & reviews). */
  dashboard: BuyerDashboardResponse;
}

type OverviewResult =
  | { key: string; status: "success"; data: OverviewData }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading buyer overview" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-2xl border bg-card p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  );
}

function orderTitleSummary(order: Order): string {
  const first = order.items[0];
  if (!first) return "Order";
  if (order.items.length === 1) return first.title;
  return `${first.title} + ${order.items.length - 1} more`;
}

export function BuyerOverview() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isBuyer = user?.role === "buyer";

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OverviewResult | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const currentKey =
    user && isBuyer ? `${user.id}::buyer-overview::${attempt}` : null;

  useEffect(() => {
    if (!currentKey) return;

    const controller = new AbortController();
    let active = true;

    Promise.all([
      fetchAllBuyerOrders(controller.signal),
      fetchCart(controller.signal),
      fetchBuyerDashboard(controller.signal),
    ])
      .then(([orders, cart, dashboard]) => {
        if (!active) return;
        setResult({
          key: currentKey,
          status: "success",
          data: { orders, cart, dashboard },
        });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;

        if (cause instanceof OrderAuthError || cause instanceof CartAuthError) {
          router.replace(LOGIN_REDIRECT);
          return;
        }

        if (cause instanceof BuyerDashboardError && cause.status === 401) {
          router.replace(LOGIN_REDIRECT);
          return;
        }

        if (
          cause instanceof OrderForbiddenError ||
          cause instanceof CartForbiddenError
        ) {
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
              : "Something went wrong while loading your dashboard.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [currentKey, router]);

  const handleDownload = async (item: PurchasedItem) => {
    if (downloadingKey !== null) return;

    setDownloadingKey(item.key);
    setDownloadError(null);

    try {
      const downloadUrl = await downloadOrderProduct(
        item.orderId,
        item.productId
      );
      window.location.assign(downloadUrl);
    } catch (cause) {
      setDownloadError(
        cause instanceof Error
          ? cause.message
          : "Could not download this product. Please try again."
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  if (!user || !isBuyer) {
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
        <h2 className="mt-4 text-xl font-semibold">Buyer access only</h2>
        <p className="mt-2 text-sm text-muted-foreground">{result.error}</p>
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load your overview"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const { orders, cart, dashboard } = result.data;
  const overview = dashboard.overview;
  const stats = getBuyerStats(orders);
  const purchased = getPurchasedItems(orders);
  const recentOrders = orders.slice(0, RECENT_ORDER_LIMIT);
  const previewPurchases = purchased.slice(0, DOWNLOAD_PREVIEW_LIMIT);

  return (
    <div className="space-y-6">
      <section aria-label="Buyer overview stats">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardStatCard
            label="Total orders"
            value={stats.totalOrders}
            hint={`${stats.pendingOrders} pending`}
            icon={ReceiptText}
          />
          <DashboardStatCard
            label="Paid orders"
            value={stats.paidOrders}
            hint="Payment verified server-side"
            icon={BadgeCheck}
            accent="success"
          />
          <DashboardStatCard
            label="Purchased items"
            value={stats.purchasedCount}
            hint="Ready in Downloads"
            icon={FolderDown}
          />
          <DashboardStatCard
            label="Total spent"
            value={formatCartPrice(stats.totalSpent, stats.currency)}
            hint="Across paid orders"
            icon={CircleDollarSign}
            accent="primary"
          />
          <DashboardStatCard
            label="Cart items"
            value={cart.summary.itemCount}
            hint={
              cart.summary.unavailableCount > 0
                ? `${cart.summary.unavailableCount} unavailable`
                : "Ready for checkout"
            }
            icon={ShoppingCart}
            accent={cart.summary.itemCount > 0 ? "warning" : "default"}
          />
          <DashboardStatCard
            label="Total downloads"
            value={overview.downloadableProducts}
            hint="Unlocked for your account"
            icon={Download}
            accent="success"
          />
          <DashboardStatCard
            label="Total reviews"
            value={overview.totalReviews}
            hint="Written on your purchases"
            icon={Star}
            accent="primary"
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Recent orders</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your latest orders and their payment status.
                </p>
              </div>
              {orders.length > 0 && (
                <Link
                  href="/buyer/orders"
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  View all
                  <ArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>

            {recentOrders.length === 0 ? (
              <DashboardEmptyState
                className="mt-5"
                icon={ShoppingBag}
                title="No orders yet"
                description="When you start a checkout for an approved product, your order will appear here."
                action={
                  <Link
                    href="/products"
                    className={buttonVariants({ variant: "default", size: "sm" })}
                  >
                    Explore products
                    <ArrowRight aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <ul className="mt-4 divide-y border-t">
                {recentOrders.map((order) => {
                  const createdLabel = formatCartDate(order.createdAt);
                  return (
                    <li
                      key={order._id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">
                            {order.tranId}
                          </span>
                          <OrderStatusBadge status={order.orderStatus} />
                        </div>
                        <p className="truncate text-sm font-medium">
                          {orderTitleSummary(order)}
                        </p>
                        {createdLabel && (
                          <p className="text-xs text-muted-foreground">
                            Placed {createdLabel}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                        <span className="text-sm font-semibold tabular-nums">
                          {formatCartPrice(order.totalAmount, order.currency)}
                        </span>
                        <Link
                          href={`/buyer/orders/${encodeURIComponent(order._id)}`}
                          className={buttonVariants({
                            variant: "outline",
                            size: "xs",
                          })}
                        >
                          Details
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  Purchased &amp; ready to download
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Files from your paid orders. Only paid buyers can download.
                </p>
              </div>
              {purchased.length > 0 && (
                <Link
                  href="/buyer/downloads"
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  All downloads
                  <ArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>

            {downloadError && (
              <div className="mt-4">
                <DashboardNotice tone="error">
                  <p>{downloadError}</p>
                </DashboardNotice>
              </div>
            )}

            {previewPurchases.length === 0 ? (
              <DashboardEmptyState
                className="mt-5"
                icon={FolderDown}
                title="Nothing to download yet"
                description="Once a payment for one of your orders is verified, its products are unlocked here."
              />
            ) : (
              <ul className="mt-4 divide-y border-t">
                {previewPurchases.map((item) => {
                  const dateLabel = formatCartDate(item.purchasedAt);
                  const busy = downloadingKey === item.key;
                  return (
                    <li
                      key={item.key}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">{item.category}</Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {item.tranId}
                          </span>
                        </div>
                        <p className="truncate text-sm font-medium">
                          {item.title}
                        </p>
                        {dateLabel && (
                          <p className="text-xs text-muted-foreground">
                            Purchased {dateLabel}
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={downloadingKey !== null}
                        onClick={() => void handleDownload(item)}
                      >
                        {busy ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="animate-spin"
                          />
                        ) : (
                          <Download aria-hidden="true" />
                        )}
                        {busy ? "Preparing…" : "Download"}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border bg-card p-6 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Cart summary</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your saved items, synced with the cart API.
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
                <ShoppingCart aria-hidden="true" className="size-5" />
              </span>
            </div>

            <dl className="my-5 space-y-3 border-y py-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Items</dt>
                <dd className="font-medium tabular-nums">
                  {cart.summary.itemCount}
                </dd>
              </div>
              {cart.summary.unavailableCount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Unavailable</dt>
                  <dd className="font-medium tabular-nums">
                    {cart.summary.unavailableCount}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 border-t pt-3 text-base font-semibold">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">
                  {formatCartPrice(
                    cart.summary.subtotal,
                    cart.summary.currency
                  )}
                </dd>
              </div>
            </dl>

            {cart.summary.itemCount > 0 ? (
              <Link
                href="/checkout"
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "h-11 w-full gap-2",
                })}
              >
                Proceed to Checkout
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/products"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 w-full gap-2",
                })}
              >
                Explore products
                <ArrowRight aria-hidden="true" />
              </Link>
            )}

            <Link
              href="/buyer/cart"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "mt-3 w-full",
              })}
            >
              Open my cart
            </Link>
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-semibold">Quick links</h2>
            <ul className="mt-3 space-y-1">
              <li>
                <Link
                  href="/buyer/orders"
                  className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <ReceiptText aria-hidden="true" className="size-4" />
                    My orders
                  </span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  href="/buyer/downloads"
                  className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <FolderDown aria-hidden="true" className="size-4" />
                    Downloads
                  </span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <UserRound aria-hidden="true" className="size-4" />
                    My profile
                  </span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
