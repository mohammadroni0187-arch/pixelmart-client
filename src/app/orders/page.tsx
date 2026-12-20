import { Suspense } from "react";
import type { Metadata } from "next";

import { OrdersListView } from "@/components/orders/orders-list-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "My Orders | PixelMart",
  description: "View your PixelMart orders and payment statuses.",
};

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Orders
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          My orders
        </h1>
        <p className="mt-2.5 text-muted-foreground">
          Track pending, paid, failed, and cancelled orders from your account.
        </p>
      </header>

      <Suspense fallback={<Skeleton className="h-48 w-full rounded-2xl" />}>
        <OrdersListView />
      </Suspense>
    </div>
  );
}
