import type { Metadata } from "next";

import { AdminOverview } from "@/components/admin/admin-overview";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard | PixelMart",
  description:
    "Review pending product submissions and seller applications on PixelMart.",
};

export default function AdminDashboardPage() {
  return <AdminOverview />;
}
