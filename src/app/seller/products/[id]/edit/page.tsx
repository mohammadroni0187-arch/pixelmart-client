import { Suspense } from "react";
import type { Metadata } from "next";

import { SellerProductForm } from "@/components/seller/seller-product-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Edit Product | PixelMart Seller Dashboard",
  description: "Update your PixelMart product listing details.",
};

function FormFallback() {
  return (
    <div aria-busy="true" aria-label="Loading product form" className="space-y-6">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Skeleton className="h-96 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SellerProductForm mode="edit" productId={id} />;
}

export default function SellerEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<FormFallback />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
