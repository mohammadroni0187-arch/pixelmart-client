import type { Metadata } from "next";

import { AdminPaymentsView } from "@/components/admin/admin-payments-view";

export const metadata: Metadata = {
  title: "Payments | PixelMart Admin Dashboard",
  description:
    "Audit settled gateway transactions, amounts and verification status on PixelMart.",
};

/** Alias of `/admin/payments` for `/dashboard/admin/payments`. */
export default function DashboardAdminPaymentsPage() {
  return (
    <section aria-labelledby="admin-payments-heading" className="space-y-5">
      <div>
        <h2
          id="admin-payments-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Payments
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Settled payment transactions derived from verified orders. Search by
          transaction, session or validation ID, and filter by payment status.
        </p>
      </div>
      <AdminPaymentsView />
    </section>
  );
}
