"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  addToCart,
  CartAuthError,
  CartDuplicateError,
  CartForbiddenError,
  fetchCart,
  notifyCartUpdated,
} from "@/lib/cart";
import { isAbortError, type Product } from "@/lib/products";

type BusyAction = "cart" | "buy" | null;
type StatusNotice =
  | { tone: "success"; title: string; body: string; showCartLink?: boolean }
  | { tone: "error"; title: string; body: string }
  | { tone: "info"; title: string; body: string; showCartLink?: boolean }
  | null;

export function ProductPurchaseActions({ product }: { product: Product }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [inCartKey, setInCartKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<StatusNotice>(null);

  const user = session?.user;
  const signedIn = user != null;
  const isBuyer = user?.role === "buyer";
  const isNonBuyer = signedIn && !isBuyer;
  const currentKey = user && isBuyer ? `${user.id}:${product._id}` : null;
  const inCart = currentKey !== null && inCartKey === currentKey;
  const returnPath = `/products/${encodeURIComponent(product._id)}`;

  // Check whether this product is already in the buyer's persisted cart.
  useEffect(() => {
    if (isPending || !signedIn || !isBuyer || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchCart(controller.signal)
      .then((cart) => {
        if (!active) return;
        const found = cart.items.some((item) => item.productId === product._id);
        if (found) setInCartKey(currentKey);
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        // Keep actions usable even if the initial status check fails.
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, signedIn, isBuyer, currentKey, product._id]);

  const redirectToLogin = () => {
    router.push(`/login?redirect=${encodeURIComponent(returnPath)}`);
  };

  const handleAddToCart = async () => {
    if (isPending || busyAction !== null) return;

    if (!signedIn) {
      redirectToLogin();
      return;
    }

    if (!isBuyer) {
      setNotice({
        tone: "info",
        title: "Buyer account required",
        body: "Only buyer accounts can add products to a cart or use checkout.",
      });
      return;
    }

    if (inCart) {
      router.push("/cart");
      return;
    }

    setNotice(null);
    setBusyAction("cart");
    const toastId = toast.loading("Adding product to cart...");
    try {
      await addToCart(product._id);
      notifyCartUpdated();
      if (currentKey) setInCartKey(currentKey);
      setNotice({
        tone: "success",
        title: "Added to cart",
        body: "This product is saved in your PixelMart cart.",
        showCartLink: true,
      });
      toast.success("Product added to your cart.", { id: toastId });
    } catch (cause) {
      if (cause instanceof CartAuthError) {
        redirectToLogin();
        return;
      }
      if (cause instanceof CartForbiddenError) {
        setNotice({
          tone: "info",
          title: "Buyer account required",
          body: cause.message,
        });
        return;
      }
      if (cause instanceof CartDuplicateError) {
        if (currentKey) setInCartKey(currentKey);
        setNotice({
          tone: "info",
          title: "Already in your cart",
          body: "This product is already saved in your cart.",
          showCartLink: true,
        });
        return;
      }
      setNotice({
        tone: "error",
        title: "Couldn't add to cart",
        body:
          cause instanceof Error
            ? cause.message
            : "Something went wrong. Please try again.",
      });
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Could not add this product to your cart.",
        { id: toastId }
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleBuyNow = async () => {
    if (isPending || busyAction !== null) return;

    if (!signedIn) {
      redirectToLogin();
      return;
    }

    if (!isBuyer) {
      setNotice({
        tone: "info",
        title: "Buyer account required",
        body: "Only buyer accounts can add products to a cart or use checkout.",
      });
      return;
    }

    if (inCart) {
      router.push("/checkout");
      return;
    }

    setNotice(null);
    setBusyAction("buy");
    try {
      await addToCart(product._id);
      notifyCartUpdated();
      if (currentKey) setInCartKey(currentKey);
      router.push("/checkout");
    } catch (cause) {
      if (cause instanceof CartAuthError) {
        redirectToLogin();
        return;
      }
      if (cause instanceof CartForbiddenError) {
        setNotice({
          tone: "info",
          title: "Buyer account required",
          body: cause.message,
        });
        return;
      }
      if (cause instanceof CartDuplicateError) {
        if (currentKey) setInCartKey(currentKey);
        router.push("/checkout");
        return;
      }
      setNotice({
        tone: "error",
        title: "Couldn't proceed to checkout",
        body:
          cause instanceof Error
            ? cause.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const disabled = isPending || busyAction !== null || isNonBuyer;

  return (
    <div className="space-y-3">
      <Button
        type="button"
        size="lg"
        className="h-11 w-full gap-2"
        disabled={disabled}
        aria-disabled={disabled}
        onClick={handleBuyNow}
      >
        {isPending || busyAction === "buy" ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <ShoppingBag aria-hidden="true" />
        )}
        {busyAction === "buy" ? "Preparing checkout…" : "Buy Now"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-11 w-full gap-2"
        disabled={disabled}
        aria-disabled={disabled}
        onClick={handleAddToCart}
      >
        {busyAction === "cart" ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : inCart ? (
          <CheckCircle2 aria-hidden="true" />
        ) : (
          <ShoppingCart aria-hidden="true" />
        )}
        {busyAction === "cart"
          ? "Adding to cart…"
          : inCart
            ? "In Cart — View Cart"
            : "Add to Cart"}
      </Button>

      {!isPending && !signedIn && (
        <p className="text-center text-xs text-muted-foreground">
          Sign in with a buyer account to add to cart or continue to checkout.
        </p>
      )}

      {!isPending && isNonBuyer && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border bg-muted/40 p-3.5 text-sm"
        >
          <ShieldAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            Buyer accounts only. Sellers and admins cannot add products to a
            cart or use checkout.
          </p>
        </div>
      )}

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          aria-live="polite"
          className={
            notice.tone === "error"
              ? "flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm"
              : "flex items-start gap-2.5 rounded-xl border bg-muted/40 p-3.5 text-sm"
          }
        >
          {notice.tone === "error" ? (
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
          ) : (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-foreground"
            />
          )}
          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <p className="font-medium text-foreground">{notice.title}</p>
              <p className="text-xs leading-5 text-muted-foreground">
                {notice.body}
              </p>
            </div>
            {notice.tone !== "error" && notice.showCartLink && (
              <Link
                href="/cart"
                className={buttonVariants({
                  variant: "outline",
                  size: "xs",
                  className: "w-fit",
                })}
              >
                View Cart
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
