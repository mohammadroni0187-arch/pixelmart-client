import type { Metadata } from "next";

import { AdminOrdersView } from "@/components/admin/admin-orders-view";

export const metadata: Metadata = {
  title: "Orders | PixelMart Admin Dashboard",
  description:
    "Search the full order ledger, including buyer identity, line items and payment state.",
};

/** Alias of `/admin/orders` for `/dashboard/admin/orders`. */
export default function DashboardAdminOrdersPage() {
  return (
    <section aria-labelledby="admin-orders-heading" className="space-y-5">
      <div>
        <h2
          id="admin-orders-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Orders
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every order placed on PixelMart, newest first. Search by order id,
          transaction id or buyer email, and filter by order status.
        </p>
      </div>
      <AdminOrdersView />
    </section>
  );
}
