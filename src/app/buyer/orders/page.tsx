import type { Metadata } from "next";

import { OrdersListView } from "@/components/orders/orders-list-view";

export const metadata: Metadata = {
  title: "My Orders | PixelMart Buyer Dashboard",
  description: "View every order and payment status in your PixelMart account.",
};

export default function BuyerOrdersPage() {
  return (
    <section aria-labelledby="buyer-orders-heading" className="space-y-5">
      <div>
        <h2
          id="buyer-orders-heading"
          className="text-lg font-semibold tracking-tight"
        >
          My orders
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every order you have started or paid for, newest first.
        </p>
      </div>
      <OrdersListView basePath="/buyer/orders" />
    </section>
  );
}
