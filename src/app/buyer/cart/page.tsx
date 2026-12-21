import type { Metadata } from "next";

import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "My Cart | PixelMart Buyer Dashboard",
  description: "Review the products saved in your PixelMart cart.",
};

export default function BuyerCartPage() {
  return (
    <section aria-labelledby="buyer-cart-heading" className="space-y-5">
      <div>
        <h2
          id="buyer-cart-heading"
          className="text-lg font-semibold tracking-tight"
        >
          My cart
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review your saved items before checkout.
        </p>
      </div>
      <CartView ordersHref="/buyer/orders" />
    </section>
  );
}
