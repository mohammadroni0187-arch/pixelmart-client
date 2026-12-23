"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Info,
  LoaderCircle,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  User,
} from "lucide-react";

import { CartSkeleton } from "@/components/cart/cart-skeleton";
import { ProductImage } from "@/components/products/product-image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  CartAuthError,
  CartForbiddenError,
  fetchCart,
  formatCartPrice,
  type CartResponse,
} from "@/lib/cart";
import {
  createOrder,
  DuplicatePendingOrderError,
  initiateStripeCheckout,
  OrderAuthError,
  OrderForbiddenError,
  PaymentNotConfiguredError,
} from "@/lib/orders";
import { isAbortError } from "@/lib/products";

type CheckoutResult =
  | { key: string; status: "success"; data: CartResponse }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

type PaymentFeedback =
  | {
      kind: "not_configured";
      message: string;
      orderId?: string;
      tranId?: string;
    }
  | { kind: "error"; message: string; orderId?: string }
  | null;

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent("/checkout")}`;

export function CheckoutView() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<PaymentFeedback>(null);

  const user = session?.user;
  const signedIn = user != null;
  const isBuyer = user?.role === "buyer";
  const currentKey = user && isBuyer ? `${user.id}::${attempt}` : null;

  // Redirect unauthenticated guests to login with return URL.
  useEffect(() => {
    if (!isPending && !signedIn) {
      router.replace(LOGIN_REDIRECT);
    }
  }, [isPending, signedIn, router]);

  // Load live approved cart items for the checkout order summary.
  useEffect(() => {
    if (isPending || !signedIn || !isBuyer || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchCart(controller.signal)
      .then((data) => {
        if (!active) return;
        setResult({ key: currentKey, status: "success", data });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof CartAuthError) {
          router.replace(LOGIN_REDIRECT);
          return;
        }
        if (cause instanceof CartForbiddenError) {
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
              : "Something went wrong while loading your order summary.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, signedIn, isBuyer, currentKey, router]);

  const handleProceedToPayment = async () => {
    if (submitting) return;
    setFeedback(null);
    setSubmitting(true);
    const toastId = toast.loading("Creating your order...");

    let orderId: string | undefined;
    let tranId: string | undefined;

    try {
      try {
        const order = await createOrder();
        orderId = order._id;
        tranId = order.tranId;
      } catch (cause) {
        if (cause instanceof DuplicatePendingOrderError && cause.orderId) {
          // Reuse the existing pending order instead of creating duplicates.
          orderId = cause.orderId;
          tranId = cause.tranId;
        } else {
          throw cause;
        }
      }

      if (!orderId) {
        throw new Error("Could not determine pending order ID.");
      }

      const init = await initiateStripeCheckout(orderId);
      toast.dismiss(toastId);
      // Full browser redirect to the official hosted Stripe Checkout page.
      window.location.assign(init.checkoutUrl);
    } catch (cause) {
      if (cause instanceof OrderAuthError) {
        router.replace(LOGIN_REDIRECT);
        return;
      }
      if (cause instanceof OrderForbiddenError) {
        setFeedback({ kind: "error", message: cause.message });
        return;
      }
      if (cause instanceof PaymentNotConfiguredError) {
        setFeedback({
          kind: "not_configured",
          message: cause.message,
          orderId: cause.orderId ?? orderId,
          tranId: cause.tranId ?? tranId,
        });
        return;
      }
      setFeedback({
        kind: "error",
        message:
          cause instanceof Error
            ? cause.message
            : "Could not start payment. Please try again.",
        orderId,
      });
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Could not start payment. Please try again.",
        { id: toastId }
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !signedIn) {
    return (
      <CartSkeleton
        label={signedIn ? "Loading checkout" : "Redirecting to sign in"}
      />
    );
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
              Only buyer accounts can access checkout. Your current role is{" "}
              <span className="font-medium text-foreground">{user.role}</span>.
            </p>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/products" className={buttonVariants({ variant: "default" })}>
              Explore products
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Go home
            </Link>
          </div>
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
              Couldn&apos;t load checkout
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {activeResult.error}
            </p>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAttempt((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
            <Link href="/cart" className={buttonVariants({ variant: "ghost" })}>
              Back to cart
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || activeResult?.status !== "success") {
    return <CartSkeleton label="Loading order summary" />;
  }

  const { items, unavailableItems, summary } = activeResult.data;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShoppingBag aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Nothing to check out yet
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {unavailableItems.length > 0
                ? "The items saved in your cart are no longer available. Remove them in your cart and add approved products to continue."
                : "Add at least one approved digital product to your cart to review an order summary."}
            </p>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/products" className={buttonVariants({ variant: "default" })}>
              Explore products
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/orders" className={buttonVariants({ variant: "outline" })}>
              My orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to cart
        </Link>
        <Link
          href="/orders"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          My orders
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
        <div className="space-y-6">
          <section
            aria-labelledby="buyer-account-heading"
            className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/5 p-6 shadow-lg shadow-indigo-950/5 dark:shadow-indigo-950/20"
          >
            <h2
              id="buyer-account-heading"
              className="flex items-center gap-2 text-base font-semibold tracking-tight"
            >
              <User aria-hidden="true" className="size-4 text-muted-foreground" />
              Buyer account
            </h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Name</dt>
                <dd className="mt-0.5 font-medium">{user.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="mt-0.5 font-medium break-all">{user.email}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="order-items-heading"
            className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/5 p-6 shadow-lg shadow-indigo-950/5 dark:shadow-indigo-950/20"
          >
            <h2
              id="order-items-heading"
              className="text-base font-semibold tracking-tight"
            >
              Items in this summary ({summary.itemCount})
            </h2>

            {unavailableItems.length > 0 && (
              <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
                {unavailableItems.length} unavailable item
                {unavailableItems.length === 1 ? " is" : "s are"} excluded from
                this order. You can remove them from your{" "}
                <Link
                  href="/cart"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  cart
                </Link>
                .
              </p>
            )}

            <ul className="mt-4 divide-y">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <ProductImage
                    image={item.product.image}
                    category={item.product.category}
                    alt={`${item.product.title} thumbnail`}
                    decorative
                    className="aspect-16/10 w-full shrink-0 rounded-xl sm:w-28"
                    initialClassName="-right-2 -bottom-4 text-5xl leading-none font-black text-white/25 select-none"
                    labelClassName="hidden"
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <Badge variant="secondary" className="w-fit">
                      {item.product.category}
                    </Badge>
                    <p className="font-medium leading-snug">
                      <Link
                        href={`/products/${encodeURIComponent(item.productId)}`}
                        className="line-clamp-2 transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                      >
                        {item.product.title}
                      </Link>
                    </p>
                  </div>

                  <span className="shrink-0 text-base font-semibold tabular-nums sm:text-right">
                    {formatCartPrice(item.product.price, item.product.currency)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="rounded-2xl border border-border/80 bg-linear-to-b from-card to-indigo-500/10 p-6 shadow-xl shadow-indigo-950/10 dark:shadow-indigo-950/25 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold tracking-tight">Order summary</h2>

          <dl className="my-5 space-y-3 border-y py-5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Products</dt>
              <dd className="font-medium tabular-nums">{summary.itemCount}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium tabular-nums">
                {formatCartPrice(summary.subtotal, summary.currency)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t pt-3 text-base font-semibold">
              <dt>Total ({summary.currency})</dt>
              <dd className="tabular-nums">
                {formatCartPrice(summary.subtotal, summary.currency)}
              </dd>
            </div>
          </dl>

          {feedback?.kind === "not_configured" && (
            <div
              role="status"
              className="mb-4 space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 text-sm"
            >
              <div className="flex items-start gap-2.5">
                <Info
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
                />
                <div className="space-y-1">
                  <p className="font-medium text-foreground">
                    Payment gateway not configured
                  </p>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {feedback.message} Your cart has not been cleared.
                  </p>
                  {feedback.tranId && (
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Ref: {feedback.tranId}
                    </p>
                  )}
                </div>
              </div>
              {feedback.orderId && (
                <Link
                  href={`/orders/${encodeURIComponent(feedback.orderId)}`}
                  className={buttonVariants({
                    variant: "outline",
                    size: "xs",
                    className: "w-fit",
                  })}
                >
                  View pending order
                </Link>
              )}
            </div>
          )}

          {feedback?.kind === "error" && (
            <div
              role="alert"
              className="mb-4 space-y-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                />
                <p className="text-xs leading-5 text-destructive">
                  {feedback.message}
                </p>
              </div>
              {feedback.orderId && (
                <Link
                  href={`/orders/${encodeURIComponent(feedback.orderId)}`}
                  className={buttonVariants({
                    variant: "outline",
                    size: "xs",
                    className: "w-fit",
                  })}
                >
                  View order
                </Link>
              )}
            </div>
          )}

          <Button
            type="button"
            size="lg"
            className="h-11 w-full gap-2"
            disabled={submitting}
            aria-disabled={submitting}
            onClick={handleProceedToPayment}
          >
            {submitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Lock aria-hidden="true" />
            )}
            {submitting ? "Creating order…" : "Proceed to Payment"}
          </Button>

          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
            Totals are verified server-side. Your cart is cleared only after
            Stripe confirms payment.
          </p>

          <Link
            href="/cart"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "mt-3 h-10 w-full",
            })}
          >
            Edit cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
