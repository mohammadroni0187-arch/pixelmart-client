import { Suspense } from "react";
import type { Metadata } from "next";

import { OrderDetailView } from "@/components/orders/order-detail-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Order Details | PixelMart Buyer Dashboard",
  description: "View details, payment status and downloads for your order.",
};

async function BuyerOrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailView orderId={id} basePath="/buyer/orders" />;
}

export default function BuyerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<Skeleton className="h-64 w-full rounded-2xl" />}
    >
      <BuyerOrderDetail params={params} />
    </Suspense>
  );
}
