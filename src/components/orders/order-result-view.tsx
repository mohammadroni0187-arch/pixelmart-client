"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  XCircle,
} from "lucide-react";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartPrice } from "@/lib/cart";
import {
  fetchOrderById,
  OrderAuthError,
  OrderForbiddenError,
  OrderNotFoundError,
  type Order,
} from "@/lib/orders";
import { isAbortError } from "@/lib/products";

type ResultKind = "success" | "failed" | "cancelled";

type FetchState =
  | { key: string; status: "success"; order: Order }
  | { key: string; status: "missing" }
  | { key: string; status: "error"; message: string };

const REASON_MESSAGES: Record<string, string> = {
  missing_transaction: "No transaction reference was provided.",
  order_not_found: "We could not find a matching order.",
  missing_validation_id: "The payment gateway did not return a validation ID.",
  gateway_not_configured:
    "SSLCommerz sandbox credentials are not configured on the server. No payment was processed.",
  validation_unreachable:
    "Could not verify the payment with SSLCommerz right now. Your order remains pending.",
  verification_failed:
    "Payment verification failed. Your order was not marked as paid.",
  unverified_redirect:
    "Payment cannot be confirmed from a browser redirect alone.",
};

export function OrderResultView({ kind }: { kind: ResultKind }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = (searchParams.get("orderId") ?? "").trim();
  const reasonCode = (searchParams.get("reason") ?? "").trim();
  const { data: session, isPending } = authClient.useSession();
  const [state, setState] = useState<FetchState | null>(null);

  const user = session?.user;
  const signedIn = user != null;
  const isBuyer = user?.role === "buyer";
  const currentKey = user && isBuyer && orderId ? `${user.id}::${orderId}` : null;

  const currentPath = orderId
    ? `/orders/${kind}?orderId=${encodeURIComponent(orderId)}`
    : `/orders/${kind}`;

  useEffect(() => {
    if (!isPending && !signedIn && orderId) {
      router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
    }
  }, [isPending, signedIn, orderId, currentPath, router]);

  useEffect(() => {
    if (isPending || !signedIn || !isBuyer || !orderId || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchOrderById(orderId, controller.signal)
      .then((order) => {
        if (!active) return;
        setState({ key: currentKey, status: "success", order });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof OrderAuthError) {
          router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
          return;
        }
        if (
          cause instanceof OrderNotFoundError ||
          cause instanceof OrderForbiddenError
        ) {
          setState({ key: currentKey, status: "missing" });
          return;
        }
        setState({
          key: currentKey,
          status: "error",
          message:
            cause instanceof Error
              ? cause.message
              : "Could not verify order status.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, signedIn, isBuyer, orderId, currentKey, currentPath, router]);

  if (orderId && (isPending || (signedIn && isBuyer && state?.key !== currentKey))) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 space-y-4">
        <Skeleton className="mx-auto size-12 rounded-full" />
        <Skeleton className="mx-auto h-7 w-52" />
        <Skeleton className="mx-auto h-4 w-72" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  const order =
    state?.key === currentKey && state.status === "success"
      ? state.order
      : null;

  // Never trust `/orders/success` URL alone — verify actual backend status.
  const isVerifiedPaid = order?.paymentStatus === "paid";
  const reasonText = reasonCode ? REASON_MESSAGES[reasonCode] : undefined;

  let icon = <Clock aria-hidden="true" className="size-6 text-amber-600 dark:text-amber-400" />;
  let iconBg = "bg-amber-500/10";
  let title = "Payment not yet verified";
  let description =
    reasonText ??
    "This page cannot confirm payment from the URL alone. Check your order status below.";

  if (kind === "success" && isVerifiedPaid) {
    icon = <CheckCircle2 aria-hidden="true" className="size-6 text-emerald-600 dark:text-emerald-400" />;
    iconBg = "bg-emerald-500/10";
    title = "Payment verified";
    description =
      "SSLCommerz confirmed your payment server-side and your order is now marked as paid.";
  } else if (kind === "cancelled" || order?.paymentStatus === "cancelled") {
    icon = <Info aria-hidden="true" className="size-6 text-muted-foreground" />;
    iconBg = "bg-muted";
    title = "Payment cancelled";
    description =
      reasonText ??
      "You cancelled the payment before completion. No charge was made and your cart is unchanged.";
  } else if (kind === "failed" || order?.paymentStatus === "failed") {
    icon = <XCircle aria-hidden="true" className="size-6 text-destructive" />;
    iconBg = "bg-destructive/10";
    title = "Payment failed";
    description =
      reasonText ??
      order?.payment.failureReason ??
      "The payment could not be completed or verified. No charge was confirmed.";
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
        <span
          className={`mx-auto flex size-12 items-center justify-center rounded-full ${iconBg}`}
        >
          {icon}
        </span>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {description}
        </p>

        {state?.key === currentKey && state.status === "error" && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-left text-xs text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>{state.message}</p>
          </div>
        )}

        {order && (
          <dl className="mt-6 space-y-2.5 rounded-xl border bg-muted/20 p-4 text-left text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Reference</dt>
              <dd className="font-mono text-xs">{order.tranId}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <OrderStatusBadge status={order.orderStatus} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Items</dt>
              <dd className="font-medium tabular-nums">{order.items.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t pt-2.5 font-semibold">
              <dt>Total ({order.currency})</dt>
              <dd className="tabular-nums">
                {formatCartPrice(order.totalAmount, order.currency)}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {order && (
            <Link
              href={`/orders/${encodeURIComponent(order._id)}`}
              className={buttonVariants({ variant: "default" })}
            >
              View order details
            </Link>
          )}
          {!isVerifiedPaid && (
            <Link
              href="/cart"
              className={buttonVariants({
                variant: order ? "outline" : "default",
              })}
            >
              Return to cart
            </Link>
          )}
          <Link href="/orders" className={buttonVariants({ variant: "outline" })}>
            My orders
          </Link>
        </div>
      </div>
    </div>
  );
}
