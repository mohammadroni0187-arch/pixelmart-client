import type { Metadata } from "next";

import { BuyerOverview } from "@/components/buyer/buyer-overview";

export const metadata: Metadata = {
  title: "Buyer Dashboard | PixelMart",
  description:
    "Track your orders, download your paid products and manage your cart.",
};

/** Alias of `/buyer` for the assignment-compatible `/dashboard/buyer` route. */
export default function DashboardBuyerPage() {
  return <BuyerOverview />;
}
