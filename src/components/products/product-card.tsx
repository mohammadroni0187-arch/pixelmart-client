import Link from "next/link";
import { ArrowRight, BadgeCheck, Star, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProductImage } from "@/components/products/product-image";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function ProductCard({
  product,
  variant = "default",
}: {
  product: Product;
  variant?: "default" | "explore" | "marketplace";
}) {
  const hasReviews = product.reviewCount > 0;
  const isExplore = variant === "explore";
  const isMarketplace = variant === "marketplace";
  const visibleTags = product.tags.slice(0, 3);
  const remainingTags = product.tags.length - visibleTags.length;
  const detailsHref = `/products/${encodeURIComponent(product._id)}`;

  // A discount only counts when the server sent one strictly below the price.
  const discountPrice =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : null;
  const discounted = discountPrice !== null;

  return (
    <Card
      className={cn(
        "group/card h-full min-w-0 pt-0",
        isExplore
          ? "rounded-xl border border-border/70 bg-linear-to-b from-card via-card to-card [--card-spacing:--spacing(3)] shadow-sm ring-0 transition-all duration-200 hover:border-indigo-500/35 hover:shadow-md dark:shadow-sm"
          : isMarketplace
            ? "overflow-hidden rounded-2xl border border-border/70 bg-card/90 [--card-spacing:--spacing(4)] shadow-[0_16px_42px_-34px_rgba(15,23,42,0.65)] ring-1 ring-border/40 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_54px_-34px_rgba(99,102,241,0.38)] hover:ring-primary/25 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            : "border-0 bg-linear-to-b from-card to-indigo-500/10 [--card-spacing:--spacing(2)] shadow-lg shadow-indigo-950/5 ring-1 ring-border/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-950/10 hover:ring-indigo-500/30 dark:shadow-indigo-950/25"
      )}
    >
      {/*
        Product thumbnail when the seller provided one; otherwise the
        deterministic category cover derived from the real category.
      */}
      <ProductImage
        image={product.image}
        category={product.category}
        alt={`${product.title} thumbnail`}
        decorative
        className={cn(
          "-mx-(--card-spacing) max-h-40 rounded-t-xl",
          isExplore
            ? "aspect-video border-b border-border/60"
            : isMarketplace
              ? "aspect-16/10 max-h-none rounded-t-2xl border-b border-border/50 transition-transform duration-300 group-hover/card:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
              : "aspect-[2.7]"
        )}
      />

      <CardHeader className={cn(isMarketplace && "gap-2.5 p-4 sm:p-5")}>
        <div className="flex items-start justify-between gap-2">
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="secondary"
              className={cn(
                "w-fit",
                isMarketplace &&
                  "rounded-full border border-border/60 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold"
              )}
            >
              {product.category}
            </Badge>
            {discounted && (
              <Badge
                variant="destructive"
                className={cn(
                  "w-fit",
                  isMarketplace && "rounded-full px-2.5 py-1 text-[11px] font-semibold"
                )}
              >
                Sale
              </Badge>
            )}
          </span>

          {hasReviews ? (
            <span
              className={cn(
                "flex items-center gap-1 pt-0.5 text-xs font-medium text-muted-foreground",
                isMarketplace &&
                  "shrink-0 rounded-full border border-amber-400/15 bg-amber-400/10 px-2 py-1 text-foreground"
              )}
            >
              <Star
                aria-hidden="true"
                className="size-3.5 fill-current text-yellow-500"
              />
              {product.averageRating.toFixed(1)}
              <span className="font-normal">({product.reviewCount})</span>
            </span>
          ) : (
            <Badge
              variant="outline"
              className={cn(
                isMarketplace && "shrink-0 rounded-full border-primary/20 bg-primary/5 px-2.5 py-1 text-[11px]"
              )}
            >
              New
            </Badge>
          )}
        </div>

        <CardTitle
          className={cn(
            "line-clamp-1 pt-1.5",
            isMarketplace &&
              "line-clamp-2 min-h-12 text-base leading-6 font-semibold tracking-tight"
          )}
        >
          <Link
            href={detailsHref}
            className={cn(
              "transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none",
              isMarketplace && "group-hover/card:text-primary"
            )}
          >
            {product.title}
          </Link>
        </CardTitle>

        <CardDescription
          className={cn(
            "line-clamp-2",
            isMarketplace && "min-h-10 text-[13px] leading-5"
          )}
        >
          {product.description}
        </CardDescription>
      </CardHeader>

      {visibleTags.length > 0 && (
        <CardContent className={cn(isMarketplace && "px-4 sm:px-5")}>
          <div className="flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className={cn(
                  isMarketplace &&
                    "rounded-full border-border/60 bg-background/60 px-2.5 py-1 text-[10px] font-medium"
                )}
              >
                {tag}
              </Badge>
            ))}
            {remainingTags > 0 && (
              <Badge
                variant="outline"
                className={cn(
                  isMarketplace &&
                    "rounded-full border-border/60 bg-background/60 px-2.5 py-1 text-[10px] font-medium"
                )}
              >
                +{remainingTags}
              </Badge>
            )}
          </div>
        </CardContent>
      )}

      <CardFooter
        className={cn(
          "mt-auto flex-col items-stretch gap-2",
          isMarketplace &&
            "gap-3 border-border/60 bg-background/40 px-4 py-4 sm:px-5"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-baseline gap-2">
            {discounted ? (
              <>
                <span
                  className={cn(
                    "text-lg font-semibold tabular-nums text-destructive",
                    isMarketplace && "font-bold"
                  )}
                >
                  {usdFormatter.format(discountPrice)}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground line-through">
                  {usdFormatter.format(product.price)}
                </span>
              </>
            ) : (
              <span className="text-lg font-semibold tabular-nums">
                {usdFormatter.format(product.price)}
              </span>
            )}
          </span>
          {product.totalSales > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp aria-hidden="true" className="size-3.5" />
              {product.totalSales} sold
            </span>
          )}
        </div>

        {product.seller && (
          <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span className="truncate">{product.seller.name}</span>
            {product.seller.verified && (
              <BadgeCheck
                aria-label="Verified seller"
                className="size-3.5 shrink-0 text-emerald-500"
              />
            )}
          </p>
        )}
        <Link
          href={detailsHref}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: cn(
              "w-full justify-between",
              isMarketplace &&
                "h-10 rounded-xl border-primary/20 bg-primary/5 px-4 text-sm font-semibold hover:border-primary/40 hover:bg-primary hover:text-primary-foreground focus-visible:ring-offset-2"
            ),
          })}
        >
          View Details
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}
