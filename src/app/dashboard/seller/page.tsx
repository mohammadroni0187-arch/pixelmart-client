import type { Metadata } from "next";

import { SellerOverview } from "@/components/seller/seller-overview";

export const metadata: Metadata = {
  title: "Seller Dashboard | PixelMart",
  description:
    "Track your products, sales and earnings on the PixelMart Seller Dashboard.",
};

/** Alias of `/seller` for the assignment-compatible `/dashboard/seller` route. */
export default function DashboardSellerPage() {
  return <SellerOverview />;
}
