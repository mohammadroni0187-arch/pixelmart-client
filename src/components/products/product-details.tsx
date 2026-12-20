import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Star,
  Tag,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ProductPurchaseActions } from "@/components/products/product-purchase-actions";
import { categoryArt } from "@/lib/category-art";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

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
  const art = categoryArt(product.category);
  const hasReviews = product.reviewCount > 0;
  const formattedPrice = formatPrice(product.price, product.currency);
  const currencyCode =
    typeof product.currency === "string" && product.currency.trim()
      ? product.currency.trim()
      : "USD";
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
          {/*
            Deterministic typographic cover art matching ProductCard — the
            public products API does not expose uploaded preview images.
          */}
          <div
            aria-hidden="true"
            className={cn(
              "relative aspect-16/10 w-full overflow-hidden rounded-2xl border shadow-sm",
              art.gradient
            )}
          >
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(255,255,255,0.4),transparent_55%)]" />
            <span className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] opacity-50 [background-size:16px_16px]" />
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/45 to-transparent" />
            <span className="absolute -right-6 -bottom-10 text-[10rem] leading-none font-black text-white/25 select-none sm:text-[12rem]">
              {art.initial}
            </span>
            <span className="absolute bottom-4 left-4 rounded-full bg-black/30 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              {art.label}
            </span>
          </div>

          <section
            aria-labelledby="product-description-heading"
            className="rounded-2xl border bg-card p-6"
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
              className="rounded-2xl border bg-card p-6"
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
        <aside className="rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-24">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{product.category}</Badge>
            <Badge variant="outline">
              <BadgeCheck aria-hidden="true" />
              Approved
            </Badge>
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

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight tabular-nums">
              {formattedPrice}
            </span>
            <span className="text-xs font-medium text-muted-foreground uppercase">
              {currencyCode}
            </span>
          </div>

          <dl className="my-6 space-y-3 border-y py-5 text-sm">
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
    </div>
  );
}
