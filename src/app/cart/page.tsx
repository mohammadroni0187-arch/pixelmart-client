import { Suspense } from "react";
import type { Metadata } from "next";

import { CartSkeleton } from "@/components/cart/cart-skeleton";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Cart | PixelMart",
  description: "Review digital products saved in your PixelMart cart.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Shopping Cart
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Your cart
        </h1>
        <p className="mt-2.5 text-muted-foreground">
          Review approved digital products saved to your account before moving
          to checkout.
        </p>
      </header>

      <Suspense fallback={<CartSkeleton />}>
        <CartView />
      </Suspense>
    </div>
  );
}
