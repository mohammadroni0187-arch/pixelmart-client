import type { Metadata } from "next";

import { AdminReviewsView } from "@/components/admin/admin-reviews-view";

export const metadata: Metadata = {
  title: "Reviews | PixelMart Admin Dashboard",
  description:
    "Moderate verified customer reviews, remove policy violations with audit reasons, or restore removed reviews.",
};

/** Alias of `/admin/reviews` for `/dashboard/admin/reviews`. */
export default function DashboardAdminReviewsPage() {
  return (
    <section aria-labelledby="admin-reviews-heading" className="space-y-5">
      <div>
        <h2
          id="admin-reviews-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Reviews
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every verified-purchase review on PixelMart. Search by reviewer or
          comment, filter by star rating, and moderate with an audit reason.
        </p>
      </div>
      <AdminReviewsView />
    </section>
  );
}
