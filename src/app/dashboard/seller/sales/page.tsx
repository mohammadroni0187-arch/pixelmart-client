import { Suspense } from "react";
import type { Metadata } from "next";

import { SellerSalesView } from "@/components/seller/seller-sales-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sales | PixelMart Seller Dashboard",
  description:
    "See every paid sale from your catalog and your 90% seller earnings.",
};

function SalesFallback() {
  return (
    <div aria-busy="true" aria-label="Loading sales" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

/** Alias of `/seller/sales` for `/dashboard/seller/sales`. */
export default function DashboardSellerSalesPage() {
  return (
    <Suspense fallback={<SalesFallback />}>
      <SellerSalesView />
    </Suspense>
  );
}
