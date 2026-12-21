
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Info,
  LoaderCircle,
  Lock,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import {
  downloadOrderProduct,
  fetchOrderById,
  initiateStripeCheckout,
  OrderAuthError,
  OrderForbiddenError,
  OrderNotFoundError,
  PaymentNotConfiguredError,
  type Order,
} from "@/lib/orders";
import { isAbortError } from "@/lib/products";

type OrderResult =
  | { key: string; status: "success"; order: Order }
  | { key: string; status: "not_found" }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

function OrderDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading order" className="space-y-6">
      <Skeleton className="h-5 w-32" />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    </div>
  );
}

/**
 * Order detail + payment + download view. `basePath` lets the Buyer dashboard
 * reuse it under /buyer/orders while /orders/[id] keeps its default.
 */
export function OrderDetailView({
  orderId,
  basePath = "/orders",
}: {
  orderId: string;
  basePath?: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OrderResult | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [downloadingProductId, setDownloadingProductId] = useState<string | null>(
    null
  );
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const [payMessage, setPayMessage] = useState<{
    tone: "info" | "error";
    text: string;
  } | null>(null);

  const user = session?.user;
  const signedIn = user != null;
  const isBuyer = user?.role === "buyer";
  const currentKey =
    user && isBuyer ? `${user.id}::${orderId}::${attempt}` : null;

  const loginRedirect = `/login?redirect=${encodeURIComponent(
    `${basePath}/${orderId}`
  )}`;

  useEffect(() => {
    if (!isPending && !signedIn) {
      router.replace(loginRedirect);
    }
  }, [isPending, signedIn, router, loginRedirect]);

  useEffect(() => {
    if (isPending || !signedIn || !isBuyer || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchOrderById(orderId, controller.signal)
      .then((order) => {
        if (!active) return;
        setResult({ key: currentKey, status: "success", order });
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

        if (cause instanceof OrderNotFoundError) {
          setResult({ key: currentKey, status: "not_found" });
          return;
        }

        setResult({
          key: currentKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Could not load this order.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, signedIn, isBuyer, currentKey, orderId, router, loginRedirect]);

  const handleInitiatePayment = async () => {
    if (retrying) return;

    setPayMessage(null);
    setRetrying(true);

    try {
      const init = await initiateStripeCheckout(orderId);
      // Full browser redirect to the official hosted Stripe Checkout page.
      window.location.assign(init.checkoutUrl);
    } catch (cause) {
      if (cause instanceof OrderAuthError) {
        router.replace(loginRedirect);
        return;
      }

      if (cause instanceof PaymentNotConfiguredError) {
        setPayMessage({ tone: "info", text: cause.message });
        return;
      }

      setPayMessage({
        tone: "error",
        text:
          cause instanceof Error
            ? cause.message
            : "Could not initiate payment.",
      });
    } finally {
      setRetrying(false);
    }
  };

  const handleDownload = async (productId: string) => {
    if (downloadingProductId) return;

    setDownloadingProductId(productId);
    setDownloadError(null);

    try {
      const downloadUrl = await downloadOrderProduct(orderId, productId);
      window.location.assign(downloadUrl);
    } catch (cause) {
      if (cause instanceof OrderAuthError) {
        router.replace(loginRedirect);
        return;
      }

      setDownloadError(
        cause instanceof Error
          ? cause.message
          : "Could not download this product. Please try again."
      );
    } finally {
      setDownloadingProductId(null);
    }
  };

  if (isPending || !signedIn) {
    return <OrderDetailSkeleton />;
  }

  if (
    !isBuyer ||
    (result?.key === currentKey && result.status === "forbidden")
  ) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <ShieldAlert
          aria-hidden="true"
          className="mx-auto size-8 text-muted-foreground"
        />
        <h2 className="mt-4 text-xl font-semibold">Buyer access only</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Only buyer accounts can view order details.
        </p>
      </div>
    );
  }

  const loading = result === null || result.key !== currentKey;
  const activeResult = result?.key === currentKey ? result : null;

  if (activeResult?.status === "not_found") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <h2 className="text-xl font-semibold">Order not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This order does not exist or does not belong to your account.
        </p>
        <Link
          href={basePath}
          className={buttonVariants({ variant: "default", className: "mt-5" })}
        >
          Back to orders
        </Link>
      </div>
    );
  }

  if (activeResult?.status === "error") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
        <AlertCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h2 className="mt-4 text-xl font-semibold">Couldn&apos;t load order</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {activeResult.error}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => setAttempt((v) => v + 1)}
        >
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  if (loading || activeResult?.status !== "success") {
    return <OrderDetailSkeleton />;
  }

  const { order } = activeResult;

  const createdLabel = formatCartDate(order.createdAt);
  const validatedLabel = order.payment.validatedAt
    ? formatCartDate(order.payment.validatedAt)
    : null;

  const isPaid =
    order.orderStatus === "paid" && order.paymentStatus === "paid";

  return (
    <div className="space-y-6">
      <Link
        href={basePath}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to orders
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                {order.tranId}
              </p>
              {createdLabel && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Placed {createdLabel}
                </p>
              )}
            </div>
            <OrderStatusBadge status={order.orderStatus} />
          </div>

          <h2 className="mt-5 text-base font-semibold">
            Order items ({order.items.length})
          </h2>

          <ul className="mt-4 divide-y">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 space-y-1">
                  <Badge variant="secondary" className="w-fit">
                    {item.category}
                  </Badge>
                  <p className="font-medium">
                    <Link
                      href={`/products/${encodeURIComponent(item.productId)}`}
                      className="transition-colors hover:text-primary hover:underline"
                    >
                      {item.title}
                    </Link>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold tabular-nums">
                    {formatCartPrice(item.price, item.currency)}
                  </span>

                  {isPaid && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={downloadingProductId !== null}
                      onClick={() => handleDownload(item.productId)}
                    >
                      {downloadingProductId === item.productId ? (
                        <>
                          <LoaderCircle
                            aria-hidden="true"
                            className="mr-2 size-4 animate-spin"
                          />
                          Downloading...
                        </>
                      ) : (
                        "Download"
                      )}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {downloadError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {downloadError}
            </p>
          )}
        </section>

        <aside className="rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Payment summary</h2>

          <dl className="my-5 space-y-3 border-y py-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Order status</dt>
              <dd className="font-medium capitalize">{order.orderStatus}</dd>
            </div>

            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Payment status</dt>
              <dd className="font-medium capitalize">{order.paymentStatus}</dd>
            </div>

            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Provider</dt>
              <dd className="font-medium uppercase">{order.paymentProvider}</dd>
            </div>

            {validatedLabel && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Verified</dt>
                <dd className="font-medium">{validatedLabel}</dd>
              </div>
            )}

            {order.payment.cardType && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="font-medium">{order.payment.cardType}</dd>
              </div>
            )}

            <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
              <dt>Total ({order.currency})</dt>
              <dd className="tabular-nums">
                {formatCartPrice(order.totalAmount, order.currency)}
              </dd>
            </div>
          </dl>

          {order.payment.failureReason && order.paymentStatus !== "paid" && (
            <p className="mb-4 rounded-xl border bg-muted/40 p-3 text-xs leading-5 text-muted-foreground">
              {order.payment.failureReason}
            </p>
          )}

          {payMessage && (
            <div
              role={payMessage.tone === "error" ? "alert" : "status"}
              className={
                payMessage.tone === "error"
                  ? "mb-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
                  : "mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground"
              }
            >
              {payMessage.tone === "error" ? (
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
              ) : (
                <Info
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
              )}
              <p>{payMessage.text}</p>
            </div>
          )}

          {order.paymentStatus === "pending" && (
            <Button
              type="button"
              size="lg"
              className="h-11 w-full gap-2"
              disabled={retrying}
              onClick={handleInitiatePayment}
            >
              {retrying ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Lock aria-hidden="true" />
              )}
              {retrying ? "Starting payment…" : "Complete Payment"}
            </Button>
          )}

          {(order.paymentStatus === "failed" ||
            order.paymentStatus === "cancelled") && (
            <Link
              href="/checkout"
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className: "h-11 w-full",
              })}
            >
              Return to checkout
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
