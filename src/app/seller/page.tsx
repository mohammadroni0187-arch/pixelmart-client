import type { Metadata } from "next";

import { SellerOverview } from "@/components/seller/seller-overview";

export const instant = false;


export const metadata: Metadata = {
  title: "Seller Dashboard | PixelMart",
  description:
    "Track your products, sales and earnings on the PixelMart Seller Dashboard.",
};

export default function SellerOverviewPage() {
  return <SellerOverview />;
}
