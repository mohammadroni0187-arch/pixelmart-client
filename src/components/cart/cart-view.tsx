"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  ShoppingCart,
  Trash2,
} from "lucide-react";

import { CartSkeleton } from "@/components/cart/cart-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  CartAuthError,
  CartForbiddenError,
  fetchCart,
  formatCartDate,
  formatCartPrice,
  notifyCartUpdated,
  removeFromCart,
  type CartResponse,
} from "@/lib/cart";
import { ProductImage } from "@/components/products/product-image";
import { isAbortError } from "@/lib/products";
import { cn } from "@/lib/utils";

type CartResult =
  | { key: string; status: "success"; data: CartResponse }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent("/cart")}`;

/**
 * Buyer cart view. `ordersHref` lets the Buyer dashboard point "View my
 * orders" at /buyer/orders while the public /cart page keeps /orders.
 */
export function CartView({
  ordersHref = "/orders",
}: {
  ordersHref?: string;
} = {}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<CartResult | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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

  // Load persisted cart for authenticated buyers.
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
              : "Something went wrong while loading your cart.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, signedIn, isBuyer, currentKey, router]);

  const handleRemove = async (productId: string) => {
    if (removingId !== null) return;
    setActionError(null);
    setRemovingId(productId);
    const toastId = toast.loading("Removing item from cart...");

    try {
      await removeFromCart(productId);
      notifyCartUpdated();
      setAttempt((value) => value + 1);
      toast.success("Item removed from your cart.", { id: toastId });
    } catch (cause) {
      if (cause instanceof CartAuthError) {
        router.replace(LOGIN_REDIRECT);
        return;
      }
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not remove this item from your cart.";
      setActionError(message);
      toast.error(message, { id: toastId });
    } finally {
      setRemovingId(null);
    }
  };

  if (isPending || !signedIn) {
    return <CartSkeleton label={signedIn ? "Loading cart" : "Redirecting to sign in"} />;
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
              Only buyer accounts can access the shopping cart and checkout.
              Your current role is <span className="font-medium text-foreground">{user.role}</span>.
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
  const cartData = activeResult?.status === "success" ? activeResult.data : null;
  const staleData = result?.status === "success" ? result.data : null;
  const displayData = cartData ?? staleData;

  if (activeResult?.status === "error") {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Couldn&apos;t load your cart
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
            <Link href="/products" className={buttonVariants({ variant: "ghost" })}>
              Browse products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !displayData) {
    return <CartSkeleton />;
  }

  const items = displayData?.items ?? [];
  const unavailableItems = displayData?.unavailableItems ?? [];
  const summary = displayData?.summary ?? {
    itemCount: 0,
    unavailableCount: 0,
    currency: "USD",
    subtotal: 0,
  };

  if (items.length === 0 && unavailableItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShoppingCart aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Browse approved digital products and add the ones you want to
              review at checkout.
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
    <div
      aria-busy={loading}
      className={cn(
        "grid gap-8 transition-opacity lg:grid-cols-[1.35fr_0.65fr] lg:items-start",
        loading ? "opacity-70" : "opacity-100"
      )}
    >
      <div className="space-y-4">
        {actionError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
            <p className="text-destructive">{actionError}</p>
          </div>
        )}

        {items.map((item) => {
          const addedLabel = formatCartDate(item.addedAt);
          const isRemoving = removingId === item.productId;

          return (
            <article
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/5 p-4 shadow-lg shadow-indigo-950/5 dark:shadow-indigo-950/20 sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${encodeURIComponent(item.productId)}`}
                aria-hidden="true"
                tabIndex={-1}
                className="relative aspect-16/10 w-full shrink-0 overflow-hidden rounded-xl sm:w-36"
              >
                <ProductImage
                  image={item.product.image}
                  category={item.product.category}
                  alt=""
                  decorative
                  className="absolute inset-0"
                  initialClassName="-right-2 -bottom-4 text-6xl leading-none font-black text-white/25 select-none"
                  labelClassName="absolute bottom-2 left-2 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm"
                />
              </Link>

              <div className="min-w-0 flex-1 space-y-1.5">
                <Badge variant="secondary" className="w-fit">
                  {item.product.category}
                </Badge>
                <h2 className="font-semibold leading-snug">
                  <Link
                    href={`/products/${encodeURIComponent(item.productId)}`}
                    className="line-clamp-2 transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                  >
                    {item.product.title}
                  </Link>
                </h2>
                {addedLabel && (
                  <p className="text-xs text-muted-foreground">
                    Added {addedLabel}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 border-t pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <span className="text-lg font-semibold tabular-nums">
                  {formatCartPrice(item.product.price, item.product.currency)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={removingId !== null}
                  onClick={() => handleRemove(item.productId)}
                >
                  {isRemoving ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Trash2 aria-hidden="true" />
                  )}
                  Remove
                </Button>
              </div>
            </article>
          );
        })}

        {unavailableItems.length > 0 && (
          <section
            aria-labelledby="unavailable-items-heading"
            className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5"
          >
            <div>
              <h2
                id="unavailable-items-heading"
                className="text-sm font-semibold text-foreground"
              >
                Unavailable items ({unavailableItems.length})
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                One or more items previously in your cart are no longer approved
                or available. They are excluded from your subtotal and checkout
                summary.
              </p>
            </div>
            <ul className="space-y-2">
              {unavailableItems.map((item) => {
                const isRemoving = removingId === item.productId;
                const addedLabel = formatCartDate(item.addedAt);

                return (
                  <li
                    key={item.productId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        Product no longer available
                      </p>
                      {addedLabel && (
                        <p className="text-xs text-muted-foreground">
                          Added {addedLabel}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={removingId !== null}
                      onClick={() => handleRemove(item.productId)}
                    >
                      {isRemoving ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 aria-hidden="true" />
                      )}
                      Remove
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      <aside className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/10 p-6 shadow-xl shadow-indigo-950/10 dark:shadow-indigo-950/25 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold tracking-tight">Cart summary</h2>

        <dl className="my-5 space-y-3 border-y py-5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Items</dt>
            <dd className="font-medium tabular-nums">{summary.itemCount}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 text-base font-semibold">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">
              {formatCartPrice(summary.subtotal, summary.currency)}
            </dd>
          </div>
        </dl>

        {summary.itemCount > 0 ? (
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
          <Button
            type="button"
            size="lg"
            className="h-11 w-full"
            disabled
            aria-disabled="true"
          >
            Proceed to Checkout
          </Button>
        )}

        <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
          Payment processing is verified server-side. Checkout creates a pending
          order and redirects to Stripe.
        </p>

        <Link
          href={ordersHref}
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "mt-3 w-full",
          })}
        >
          View my orders
        </Link>
      </aside>
    </div>
  );
}
