import { Suspense } from "react";
import type { Metadata } from "next";

import ExploreProducts from "@/components/products/explore-products";
import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";

export const metadata: Metadata = {
  title: "Explore Products | PixelMart",
  description:
    "Search, filter and sort approved digital products from independent creators.",
};

/** The interactive marketplace reads shareable filters from the URL. */
export default function ProductsPage() {
  return (
    <div className="mx-auto w-full max-w-[1728px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
      <Suspense fallback={<ProductGridSkeleton autoFit />}>
        <ExploreProducts />
      </Suspense>
    </div>
  );
}