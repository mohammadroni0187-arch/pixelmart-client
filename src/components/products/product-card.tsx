import Link from "next/link";
import { ArrowRight, Star, TrendingUp } from "lucide-react";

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
import { categoryArt } from "@/lib/category-art";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/products";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function ProductCard({ product }: { product: Product }) {
  const art = categoryArt(product.category);
  const hasReviews = product.reviewCount > 0;
  const visibleTags = product.tags.slice(0, 3);
  const remainingTags = product.tags.length - visibleTags.length;
  const detailsHref = `/products/${encodeURIComponent(product._id)}`;

  return (
    <Card className="h-full pt-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-foreground/20">
      {/*
        Category cover art — the products API has no image field, so this is a
        deterministic typographic cover derived from the real category, not an
        uploaded thumbnail.
      */}
      <div
        aria-hidden="true"
        className={cn(
          "relative -mx-(--card-spacing) mb-(--card-spacing) aspect-16/10 overflow-hidden rounded-t-xl",
          art.gradient
        )}
      >
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(255,255,255,0.4),transparent_55%)]" />
        <span className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] opacity-50 [background-size:14px_14px]" />
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/45 to-transparent" />
        <span className="absolute -right-4 -bottom-8 text-[7rem] leading-none font-black text-white/25 select-none">
          {art.initial}
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-black/30 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          {art.label}
        </span>
      </div>

      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <Badge variant="secondary" className="w-fit">
            {product.category}
          </Badge>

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

      <CardFooter className="mt-auto flex-col items-stretch gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-semibold tabular-nums">
            {usdFormatter.format(product.price)}
          </span>
          {product.totalSales > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp aria-hidden="true" className="size-3.5" />
              {product.totalSales} sold
            </span>
          )}
        </div>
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
