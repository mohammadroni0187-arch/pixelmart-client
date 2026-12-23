import type { Metadata } from "next";

import { SellerEarningsView } from "@/components/seller/seller-earnings-view";

export const metadata: Metadata = {
  title: "Earnings | PixelMart Seller Dashboard",
  description:
    "Your 90% seller earnings, monthly earnings chart and complete earnings history.",
};

/** Alias of `/seller/earnings` for `/dashboard/seller/earnings`. */
export default function DashboardSellerEarningsPage() {
  return <SellerEarningsView />;
}
