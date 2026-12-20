"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, LoaderCircle, ShoppingBag, ShoppingCart, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import type { Product } from "@/lib/products";

type ActionNotice = "cart" | "buy" | null;

const NOTICE_COPY: Record<Exclude<ActionNotice, null>, { title: string; body: string }> = {
  cart: {
    title: "Cart isn't available yet",
    body: "You're signed in and ready. Adding items to a cart will be enabled once cart support is added.",
  },
  buy: {
    title: "Checkout isn't available yet",
    body: "Payments and purchases are not enabled yet. No charge was made and no order was created.",
  },
};

export function ProductPurchaseActions({ product }: { product: Product }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [notice, setNotice] = useState<ActionNotice>(null);

  const signedIn = session?.user != null;
  const returnPath = `/products/${encodeURIComponent(product._id)}`;

  const handleAction = (action: Exclude<ActionNotice, null>) => {
    if (isPending) return;

    if (!signedIn) {
      router.push(`/login?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    setNotice(action);
  };

  return (
    <div className="space-y-3">
      <Button
        type="button"
        size="lg"
        className="h-11 w-full gap-2"
        disabled={isPending}
        aria-disabled={isPending}
        onClick={() => handleAction("buy")}
      >
        {isPending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <ShoppingBag aria-hidden="true" />
        )}
        Buy Now
      </Button>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-11 w-full gap-2"
        disabled={isPending}
        aria-disabled={isPending}
        onClick={() => handleAction("cart")}
      >
        <ShoppingCart aria-hidden="true" />
        Add to Cart
      </Button>

      {!isPending && !signedIn && (
        <p className="text-center text-xs text-muted-foreground">
          You&apos;ll be asked to sign in before continuing.
        </p>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border bg-muted/40 p-3.5 text-sm"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-medium text-foreground">
              {NOTICE_COPY[notice].title}
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              {NOTICE_COPY[notice].body}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Dismiss notice"
            onClick={() => setNotice(null)}
          >
            <X aria-hidden="true" className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
