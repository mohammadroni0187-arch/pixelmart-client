import { Suspense } from "react";
import type { Metadata } from "next";

import { CartSkeleton } from "@/components/cart/cart-skeleton";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout | PixelMart",
  description: "Review your order summary from items in your PixelMart cart.",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Checkout
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Order summary
        </h1>
        <p className="mt-2.5 text-muted-foreground">
          Review the approved digital products currently in your cart. Payment
          is processed securely through Stripe Checkout.
        </p>
      </header>

      <Suspense fallback={<CartSkeleton label="Loading checkout" />}>
        <CheckoutView />
      </Suspense>
    </div>
  );
}
