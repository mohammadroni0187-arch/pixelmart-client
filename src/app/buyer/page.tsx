import type { Metadata } from "next";

import { BuyerOverview } from "@/components/buyer/buyer-overview";

export const instant = false;

export const metadata: Metadata = {
  title: "Buyer Dashboard | PixelMart",
  description:
    "Track your orders, download your paid products and manage your cart.",
};

export default function BuyerDashboardPage() {
  return <BuyerOverview />;
}