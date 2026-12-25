"use client";

import Link from "next/link";
import { BadgeCheck, Star, TrendingUp } from "lucide-react";

import { ProductQuickAdd } from "@/components/home/product-quick-add";
import { ProductImage } from "@/components/products/product-image";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/**
 * Responsive marketplace shelf grid: one card on mobile, two on tablet, and
 * four on desktop — the same track sizing as the reference marketplace.
 * Cards are always left-aligned, even when the live catalogue holds fewer
 * items than a full row.
 */
export function shelfGridClass(): string {
  return "grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4";
}

/**
 * Marketplace card used by the homepage shelves and product grid. It mirrors
 * the reference layout: cover art with a derived status badge, rating and
 * sales facts, title, creator, USD price and a real add-to-cart action. Every
 * label is computed from the product data returned by the API.
 */
export function ProductShelfCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const detailsHref = `/products/${encodeURIComponent(product._id)}`;
  const hasReviews = product.reviewCount > 0;

  // A discount only counts when the server sent one strictly below the price.
  const discountPrice =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : null;
  const discountPercent =
    discountPrice !== null
      ? Math.round(((product.price - discountPrice) / product.price) * 100)
      : null;

  const badge =
    discountPercent !== null && discountPercent > 0
      ? {
          label: `${discountPercent}% OFF`,
          className: "bg-rose-500 text-white ring-rose-300/40",
        }
      : !hasReviews
        ? {
            label: "New",
            className: "bg-indigo-500 text-white ring-indigo-300/40",
          }
        : product.averageRating >= 4.5
          ? {
              label: "Top Rated",
              className: "bg-emerald-500 text-white ring-emerald-200/40",
            }
          : {
              label: "Popular",
              className: "bg-amber-500 text-white ring-amber-200/40",
            };

  return (
    <article
      className={cn(
        "group/card flex h-full min-w-0 flex-col rounded-2xl border border-border/70 bg-card p-2.5 text-card-foreground shadow-[0_18px_44px_-34px_rgba(30,27,75,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_26px_54px_-30px_rgba(79,70,229,0.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-xl bg-muted ring-1 ring-inset ring-border/50">
        <Link href={detailsHref} tabIndex={-1} aria-hidden="true" className="block">
          <ProductImage
            image={product.image}
            category={product.category}
            seed={product._id}
            mockup
            alt={`${product.title} thumbnail`}
            decorative
            className="aspect-16/10 w-full transition-transform duration-500 ease-out group-hover/card:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
            patternClassName="[background-size:12px_12px]"
          />
        </Link>

        <span
          className={cn(
            "pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center rounded-full px-2.5 py-1 text-[10px] leading-none font-bold tracking-wide uppercase shadow-sm ring-1",
            badge.className
          )}
        >
          {badge.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3 pb-0.5">
        <div className="flex items-center justify-between gap-2 text-[11px] leading-none">
          {hasReviews ? (
            <span className="inline-flex min-w-0 items-center gap-1 font-semibold text-foreground">
              <Star
                aria-hidden="true"
                className="size-3.5 shrink-0 fill-amber-400 text-amber-400"
              />
              {product.averageRating.toFixed(1)}
              <span className="truncate font-normal text-muted-foreground">
                ({product.reviewCount}{" "}
                {product.reviewCount === 1 ? "review" : "reviews"})
              </span>
            </span>
          ) : (
            <span className="truncate font-medium text-muted-foreground">
              No reviews yet
            </span>
          )}

          {product.totalSales > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-muted-foreground">
              <TrendingUp aria-hidden="true" className="size-3.5" />
              {product.totalSales} sold
            </span>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-10 text-[14px] leading-5 font-bold tracking-tight sm:text-[15px]">
          <Link
            href={detailsHref}
            className="rounded-sm transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            {product.title}
          </Link>
        </h3>

        {product.seller && (
          <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground">
            <UserAvatar
              name={product.seller.name}
              image={product.seller.image}
              decorative
              className="size-5 text-[9px]"
            />
            <span className="truncate">
              by{" "}
              <span className="font-medium text-foreground/80">
                {product.seller.name}
              </span>
            </span>
            {product.seller.verified && (
              <BadgeCheck
                aria-label="Verified seller"
                className="size-3.5 shrink-0 text-emerald-500"
              />
            )}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
          <div className="min-w-0">
            {discountPrice !== null ? (
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="text-[17px] leading-none font-bold tracking-tight text-foreground tabular-nums">
                  {usdFormatter.format(discountPrice)}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground line-through tabular-nums">
                  {usdFormatter.format(product.price)}
                </span>
              </div>
            ) : (
              <span className="text-[17px] leading-none font-bold tracking-tight text-foreground tabular-nums">
                {usdFormatter.format(product.price)}
              </span>
            )}
          </div>

          <ProductQuickAdd
            productId={product._id}
            productTitle={product.title}
          />
        </div>
      </div>
    </article>
  );
}

/** Loading placeholder matching the redesigned card footprint. */
export function ProductShelfSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-2.5 shadow-[0_18px_44px_-34px_rgba(30,27,75,0.35)]"
    >
      <div className="aspect-16/10 w-full animate-pulse rounded-xl bg-muted" />
      <div className="flex flex-1 flex-col px-1 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-16 animate-pulse rounded bg-muted" />
          <div className="h-3 w-12 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-2.5 h-4 w-11/12 animate-pulse rounded bg-muted" />
        <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-2 flex items-center gap-2">
          <div className="size-5 animate-pulse rounded-full bg-muted" />
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="h-5 w-14 animate-pulse rounded bg-muted" />
          <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}
