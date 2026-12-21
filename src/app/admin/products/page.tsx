import type { Metadata } from "next";

import { AdminPendingProductsView } from "@/components/admin/admin-pending-products-view";

export const metadata: Metadata = {
  title: "Pending Products | PixelMart Admin Dashboard",
  description:
    "Approve or reject seller product submissions awaiting admin review.",
};

export default function AdminProductsPage() {
  return (
    <section aria-labelledby="admin-products-heading" className="space-y-5">
      <div>
        <h2
          id="admin-products-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Pending products
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve products to publish them in the storefront, or reject them
          with a reason for the seller.
        </p>
      </div>
      <AdminPendingProductsView />
    </section>
  );
}
