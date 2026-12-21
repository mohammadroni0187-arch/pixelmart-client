import type { Metadata } from "next";

import { BuyerDownloadsView } from "@/components/buyer/buyer-downloads-view";

export const metadata: Metadata = {
  title: "Downloads | PixelMart Buyer Dashboard",
  description: "Download the products from your paid PixelMart orders.",
};

export default function BuyerDownloadsPage() {
  return (
    <section aria-labelledby="buyer-downloads-heading" className="space-y-5">
      <div>
        <h2
          id="buyer-downloads-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Downloads
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Products from your paid orders, ready to download.
        </p>
      </div>
      <BuyerDownloadsView />
    </section>
  );
}
