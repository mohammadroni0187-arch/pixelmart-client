import type { Metadata } from "next";

import { SellerReviews } from "@/components/seller/seller-reviews";

export const metadata: Metadata = {
  title: "Customer Reviews | PixelMart Seller Dashboard",
  description: "Read and filter the reviews buyers have left on your products.",
};

/** Alias of `/seller/reviews` for `/dashboard/seller/reviews`. */
export default function DashboardSellerReviewsPage() {
  return (
    <section aria-labelledby="seller-reviews-heading" className="space-y-5">
      <div>
        <h2
          id="seller-reviews-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Customer reviews
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Feedback from verified purchases on your products. Filter by rating
          to see what buyers think of each listing.
        </p>
      </div>

      <SellerReviews />
    </section>
  );
}
