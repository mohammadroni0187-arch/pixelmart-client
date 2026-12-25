"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  addToCart,
  CartAuthError,
  CartDuplicateError,
  CartForbiddenError,
  notifyCartUpdated,
} from "@/lib/cart";
import { cn } from "@/lib/utils";

/**
 * Quick "Add to Cart" action used on homepage product cards. It reuses the
 * existing buyer cart API and session handling: signed-out visitors are sent
 * to sign in, non-buyer accounts get an honest notice, and duplicates open
 * the cart instead of creating a second entry.
 */
export function ProductQuickAdd({
  productId,
  productTitle,
  className,
}: {
  productId: string;
  productTitle: string;
  className?: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [status, setStatus] = useState<"idle" | "adding" | "added">("idle");

  const user = session?.user;
  const busy = status === "adding";

  const handleClick = async () => {
    if (isPending || busy) return;

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent("/")}`);
      return;
    }

    if (user.role !== "buyer") {
      toast.info("Buyer account required", {
        description:
          "Only buyer accounts can add products to a cart or use checkout.",
      });
      return;
    }

    if (status === "added") {
      router.push("/cart");
      return;
    }

    setStatus("adding");
    const toastId = toast.loading("Adding product to cart...");
    try {
      await addToCart(productId);
      notifyCartUpdated();
      setStatus("added");
      toast.success("Product added to your cart.", { id: toastId });
    } catch (cause) {
      if (cause instanceof CartAuthError) {
        toast.dismiss(toastId);
        router.push(`/login?redirect=${encodeURIComponent("/")}`);
        return;
      }
      if (cause instanceof CartDuplicateError) {
        setStatus("added");
        toast.info("Already in your cart — opening cart.", { id: toastId });
        router.push("/cart");
        return;
      }
      if (cause instanceof CartForbiddenError) {
        setStatus("idle");
        toast.error("Buyer account required", {
          id: toastId,
          description: cause.message,
        });
        return;
      }
      setStatus("idle");
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Could not add this product to your cart.",
        { id: toastId }
      );
    }
  };

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void handleClick();
      }}
      disabled={isPending || busy}
      aria-label={
        status === "added"
          ? `${productTitle} is in your cart — open cart`
          : `Add ${productTitle} to cart`
      }
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-bold whitespace-nowrap shadow-pm-brand transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-70 motion-reduce:transition-none sm:px-3.5 sm:text-xs",
        status === "added"
          ? "bg-emerald-600 text-white hover:bg-emerald-700"
          : "bg-primary text-primary-foreground hover:-translate-y-0.5 hover:bg-primary/90 motion-reduce:hover:translate-y-0",
        className
      )}
    >
      {busy ? (
        <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
      ) : status === "added" ? (
        <Check aria-hidden="true" className="size-3.5" />
      ) : (
        <ShoppingCart aria-hidden="true" className="size-3.5" />
      )}
      <span>{busy ? "Adding…" : status === "added" ? "In Cart" : "Add to Cart"}</span>
    </button>
  );
}
