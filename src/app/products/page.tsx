import { Suspense } from "react";
import type { Metadata } from "next";

import ExploreProducts from "@/components/products/explore-products";
import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";

export const metadata: Metadata = {
  title: "Explore Products | PixelMart",
  description:
    "Search, filter and sort approved digital products from independent creators.",
};

/**
 * Explore Products page. The interactive body reads the URL via
 * `useSearchParams`, so it is wrapped in Suspense to keep this route
 * statically prerenderable (required for production builds).
 */
export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-[1728px] px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Marketplace
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Explore products
        </h1>
        <p className="mt-2.5 text-muted-foreground">
          Search approved products by title, description or tag, then narrow
          results by category, price and sort order.
        </p>
      </header>

      <Suspense fallback={<ProductGridSkeleton />}>
        <ExploreProducts />
      </Suspense>
    </div>
  );
}
