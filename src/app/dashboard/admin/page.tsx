import type { Metadata } from "next";

import { AdminOverview } from "@/components/admin/admin-overview";

export const metadata: Metadata = {
  title: "Admin Dashboard | PixelMart",
  description:
    "Review pending product submissions and seller applications on PixelMart.",
};

/** Alias of `/admin` for the assignment-compatible `/dashboard/admin` route. */
export default function DashboardAdminPage() {
  return <AdminOverview />;
}
