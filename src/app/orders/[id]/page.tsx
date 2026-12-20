import { Suspense } from "react";
import type { Metadata } from "next";

import { OrderDetailView } from "@/components/orders/order-detail-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Order Details | PixelMart",
  description: "View details and payment status for your PixelMart order.",
};

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailView orderId={id} />;
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Orders
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Order details
        </h1>
      </header>

      <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
        <OrderDetailContent params={params} />
      </Suspense>
    </div>
  );
}
