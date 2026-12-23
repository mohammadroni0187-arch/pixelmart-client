import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  FileText,
  Star,
  Tag,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ProductMediaGallery } from "@/components/products/product-media-gallery";
import { ProductPurchaseActions } from "@/components/products/product-purchase-actions";
import { ProductReviews } from "@/components/products/product-reviews";
import type { Product } from "@/lib/products";

function formatPrice(price: number, currency: string): string {
  const safeCurrency =
    typeof currency === "string" && /^[A-Z]{3}$/.test(currency.trim())
      ? currency.trim()
      : "USD";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
    }).format(price);
  } catch {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  }
}

function formatDate(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date);
}

export function ProductDetails({ product }: { product: Product }) {
  const hasReviews = product.reviewCount > 0;
  const formattedPrice = formatPrice(product.price, product.currency);
  const currencyCode =
    typeof product.currency === "string" && product.currency.trim()
      ? product.currency.trim()
      : "USD";

  // A discount only counts when the server sent one strictly below the price.
  const discountPrice =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : null;
  const discounted = discountPrice !== null;
  const formattedDiscount =
    discountPrice !== null ? formatPrice(discountPrice, product.currency) : null;
  const savingsPercent =
    discounted && product.price > 0
      ? Math.round((1 - (discountPrice as number) / product.price) * 100)
      : null;

  const createdLabel = formatDate(product.createdAt);
  const updatedLabel = formatDate(product.updatedAt);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to products
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        {/* Left column: category cover art, description & tags */}
        <div className="space-y-6">
          {/* Product thumbnail + optional preview gallery, with category art fallback. */}
          <ProductMediaGallery
            title={product.title}
            category={product.category}
            image={product.image}
            previewImages={product.previewImages}
          />

          <section
            aria-labelledby="product-description-heading"
            className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/5 p-6 shadow-lg shadow-indigo-950/5 dark:shadow-indigo-950/20"
          >
            <h2
              id="product-description-heading"
              className="text-lg font-semibold tracking-tight"
            >
              About this product
            </h2>
            <p className="mt-3 text-sm leading-7 break-words whitespace-pre-line text-muted-foreground sm:text-[0.95rem]">
              {product.description}
            </p>
          </section>

          {product.tags.length > 0 && (
            <section
              aria-labelledby="product-tags-heading"
              className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/5 p-6 shadow-lg shadow-indigo-950/5 dark:shadow-indigo-950/20"
            >
              <h2
                id="product-tags-heading"
                className="flex items-center gap-2 text-sm font-semibold"
              >
                <Tag aria-hidden="true" className="size-4 text-muted-foreground" />
                Tags
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right column: summary card & actions */}
        <aside className="rounded-2xl border border-border/80 bg-linear-to-br from-card via-card to-indigo-500/10 p-6 shadow-xl shadow-indigo-950/10 dark:shadow-indigo-950/25 lg:sticky lg:top-24">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{product.category}</Badge>
            <Badge variant="outline">
              <BadgeCheck aria-hidden="true" />
              Approved
            </Badge>
            {discounted && <Badge variant="destructive">Sale</Badge>}
            {hasReviews ? (
              <span className="ml-auto flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Star
                  aria-hidden="true"
                  className="size-3.5 fill-current text-yellow-500"
                />
                {product.averageRating.toFixed(1)}
                <span className="font-normal">({product.reviewCount})</span>
              </span>
            ) : (
              <Badge variant="outline" className="ml-auto">
                New
              </Badge>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight break-words sm:text-3xl">
            {product.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            {discounted && formattedDiscount ? (
              <>
                <span className="text-3xl font-bold tracking-tight tabular-nums text-destructive">
                  {formattedDiscount}
                </span>
                <span className="text-base tabular-nums text-muted-foreground line-through">
                  {formattedPrice}
                </span>
                {savingsPercent !== null && savingsPercent > 0 && (
                  <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                    Save {savingsPercent}%
                  </span>
                )}
              </>
            ) : (
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                {formattedPrice}
              </span>
            )}
            <span className="text-xs font-medium text-muted-foreground uppercase">
              {currencyCode}
            </span>
          </div>

          {product.seller && (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
              <span>By</span>
              <Link
                href={`/creators/${encodeURIComponent(product.seller.id)}`}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {product.seller.name}
              </Link>
              {product.seller.verified && (
                <BadgeCheck
                  aria-label="Verified seller"
                  className="size-4 text-emerald-500"
                />
              )}
            </p>
          )}

          <dl className="my-6 space-y-3 border-y py-5 text-sm">
            {product.fileType && (
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <FileText aria-hidden="true" className="size-4" />
                  File
                </dt>
                <dd className="font-medium">
                  {product.fileType.toUpperCase()}
                  {product.fileSize ? ` · ${product.fileSize}` : ""}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <TrendingUp aria-hidden="true" className="size-4" />
                Sales
              </dt>
              <dd className="font-medium tabular-nums">
                {product.totalSales}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Star aria-hidden="true" className="size-4" />
                Reviews
              </dt>
              <dd className="font-medium tabular-nums">
                {hasReviews
                  ? `${product.averageRating.toFixed(1)} (${product.reviewCount})`
                  : "No reviews yet"}
              </dd>
            </div>

            {createdLabel && (
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar aria-hidden="true" className="size-4" />
                  Listed
                </dt>
                <dd className="font-medium">{createdLabel}</dd>
              </div>
            )}

            {updatedLabel && updatedLabel !== createdLabel && (
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar aria-hidden="true" className="size-4" />
                  Updated
                </dt>
                <dd className="font-medium">{updatedLabel}</dd>
              </div>
            )}
          </dl>

          <ProductPurchaseActions product={product} />
        </aside>
      </div>

      {/* Reviews sit below the two-column layout so they span the page. */}
      <div className="mt-8">
        <ProductReviews productId={product._id} />
      </div>
    </div>
  );
}
