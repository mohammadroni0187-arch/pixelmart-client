import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetails } from "@/components/products/product-details";
import { ProductDetailsSkeleton } from "@/components/products/product-details-skeleton";
import {
  fetchProductById,
  ProductNotFoundError,
  type Product,
} from "@/lib/products";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const product = await fetchProductById(id);
    const description =
      product.description.length > 160
        ? `${product.description.slice(0, 157)}...`
        : product.description;

    return {
      title: `${product.title} | PixelMart`,
      description,
    };
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return {
        title: "Product Not Found | PixelMart",
        description: "This product doesn't exist or isn't currently available.",
      };
    }

    return {
      title: "Product | PixelMart",
      description: "View approved digital product details on PixelMart.",
    };
  }
}

async function ProductContent({ params }: ProductPageProps) {
  const { id } = await params;
  let product: Product;

  try {
    product = await fetchProductById(id);
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      notFound();
    }
    throw error;
  }

  return <ProductDetails product={product} />;
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
