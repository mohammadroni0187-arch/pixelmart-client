import type { Metadata } from "next";

import { AdminSellerApplicationsView } from "@/components/admin/admin-seller-applications-view";

export const metadata: Metadata = {
  title: "Seller Applications | PixelMart Admin Dashboard",
  description:
    "Approve or reject buyer applications to become PixelMart sellers.",
};

/** Alias of `/admin/seller-applications` for `/dashboard/admin/sellers`. */
export default function DashboardAdminSellersPage() {
  return (
    <section
      aria-labelledby="admin-applications-heading"
      className="space-y-5"
    >
      <div>
        <h2
          id="admin-applications-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Seller applications
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Approving an application upgrades the buyer&apos;s account to seller
          so they can upload and sell products.
        </p>
      </div>
      <AdminSellerApplicationsView />
    </section>
  );
}
