import type { Metadata } from "next";

import { OrdersListView } from "@/components/orders/orders-list-view";

export const metadata: Metadata = {
  title: "My Purchases | PixelMart Buyer Dashboard",
  description: "View every order and payment status in your PixelMart account.",
};

/**
 * Alias of `/buyer/orders` for the assignment-compatible
 * `/dashboard/buyer/purchases` route. Detail links resolve to the canonical
 * `/buyer/orders/:id` route, which renders the same order detail view.
 */
export default function DashboardBuyerPurchasesPage() {
  return (
    <section aria-labelledby="buyer-purchases-heading" className="space-y-5">
      <div>
        <h2
          id="buyer-purchases-heading"
          className="text-lg font-semibold tracking-tight"
        >
          My purchases
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every order you have started or paid for, newest first.
        </p>
      </div>
      <OrdersListView basePath="/buyer/orders" />
    </section>
  );
}
