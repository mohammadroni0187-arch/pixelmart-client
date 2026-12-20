import { Suspense } from "react";
import type { Metadata } from "next";

import { OrderResultView } from "@/components/orders/order-result-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment Failed | PixelMart",
  description: "Your PixelMart payment could not be completed.",
};

export default function OrderFailedPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <Suspense fallback={<Skeleton className="mx-auto h-64 max-w-xl rounded-2xl" />}>
        <OrderResultView kind="failed" />
      </Suspense>
    </div>
  );
}
