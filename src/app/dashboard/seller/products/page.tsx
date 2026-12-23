import type { Metadata } from "next";

import { SellerProductsView } from "@/components/seller/seller-products-view";

export const metadata: Metadata = {
  title: "My Products | PixelMart Seller Dashboard",
  description:
    "Search, review, edit and manage the digital products in your PixelMart seller catalog.",
};

/** Alias of `/seller/products` for `/dashboard/seller/products`. */
export default function DashboardSellerProductsPage() {
  return <SellerProductsView />;
}
