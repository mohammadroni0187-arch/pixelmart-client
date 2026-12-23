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
  variant?: "default" | "explore";
}) {
  const hasReviews = product.reviewCount > 0;
  const isExplore = variant === "explore";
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
        "h-full min-w-0 pt-0 transition-all",
        isExplore
          ? "rounded-xl border border-border/70 bg-linear-to-b from-card via-card to-card [--card-spacing:--spacing(3)] shadow-sm ring-0 duration-200 hover:border-indigo-500/35 hover:shadow-md dark:shadow-sm"
          : "border-0 bg-linear-to-b from-card to-indigo-500/10 [--card-spacing:--spacing(2)] shadow-lg shadow-indigo-950/5 ring-1 ring-border/80 duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-950/10 hover:ring-indigo-500/30 dark:shadow-indigo-950/25"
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
            : "aspect-[2.7]"
        )}
      />

      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="w-fit">
              {product.category}
            </Badge>
            {discounted && (
              <Badge variant="destructive" className="w-fit">
                Sale
              </Badge>
            )}
          </span>

          {hasReviews ? (
            <span className="flex items-center gap-1 pt-0.5 text-xs font-medium text-muted-foreground">
              <Star
                aria-hidden="true"
                className="size-3.5 fill-current text-yellow-500"
              />
              {product.averageRating.toFixed(1)}
              <span className="font-normal">({product.reviewCount})</span>
            </span>
          ) : (
            <Badge variant="outline">New</Badge>
          )}
        </div>

        <CardTitle className="line-clamp-1 pt-1.5">
          <Link
            href={detailsHref}
            className="transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
          >
            {product.title}
          </Link>
        </CardTitle>

        <CardDescription className="line-clamp-2">
          {product.description}
        </CardDescription>
      </CardHeader>

      {visibleTags.length > 0 && (
        <CardContent>
          <div className="flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
            {remainingTags > 0 && (
              <Badge variant="outline">+{remainingTags}</Badge>
            )}
          </div>
        </CardContent>
      )}

      <CardFooter className="mt-auto flex-col items-stretch gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-baseline gap-2">
            {discounted ? (
              <>
                <span className="text-lg font-semibold tabular-nums text-destructive">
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
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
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
            className: "w-full justify-between",
          })}
        >
          View Details
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}
