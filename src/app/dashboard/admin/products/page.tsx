import type { Metadata } from "next";

import { AdminPendingProductsView } from "@/components/admin/admin-pending-products-view";

export const metadata: Metadata = {
  title: "Product Management | PixelMart Admin Dashboard",
  description:
    "Approve or reject seller product submissions awaiting admin review.",
};

/** Alias of `/admin/products` for `/dashboard/admin/products`. */
export default function DashboardAdminProductsPage() {
  return (
    <section aria-labelledby="admin-products-heading" className="space-y-5">
      <div>
        <h2
          id="admin-products-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Product management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review products in every moderation state, archive listings, or remove
          products that are not part of an active or paid order.
        </p>
      </div>
      <AdminPendingProductsView />
    </section>
  );
}
