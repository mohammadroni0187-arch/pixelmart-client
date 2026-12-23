import { Suspense } from "react";
import type { Metadata } from "next";

import { CreatorProfileView } from "@/components/products/creator-profile-view";
import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Creator Profile | PixelMart",
  description: "Explore products published by a PixelMart creator.",
};

export default function CreatorPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductGridSkeleton />}>
      <CreatorPageContent params={params} />
    </Suspense>
  );
}

async function CreatorPageContent({ params }: PageProps) {
  const { id } = await params;
  return <CreatorProfileView id={id} key={id} />;
}
