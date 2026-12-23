import type { Metadata } from "next";

import { BuyerReviews } from "@/components/buyer/buyer-reviews";

export const metadata: Metadata = {
  title: "My Reviews | PixelMart Buyer Dashboard",
  description: "Read, edit and delete the reviews you have left on products you purchased.",
};

/** Alias of `/buyer/reviews` for `/dashboard/buyer/reviews`. */
export default function DashboardBuyerReviewsPage() {
  return (
    <section aria-labelledby="buyer-reviews-heading" className="space-y-5">
      <div>
        <h2
          id="buyer-reviews-heading"
          className="text-lg font-semibold tracking-tight"
        >
          My reviews
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every review you&apos;ve written, with the product it belongs to.
          Only verified purchases can be reviewed.
        </p>
      </div>

      <BuyerReviews />
    </section>
  );
}
