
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

  const visibleTags = product.tags.slice(0, 2);
  const remainingTags = product.tags.length - visibleTags.length;

  const detailsHref = `/products/${encodeURIComponent(product._id)}`;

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
        "group/card flex h-full min-w-0 flex-col overflow-hidden",
        isExplore
          ? "gap-0 rounded-xl border border-border/70 bg-card p-0 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-lg"
          : isMarketplace
            ? "gap-0 rounded-xl border border-border/70 bg-card p-0 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            : "pt-0 border-0 bg-linear-to-b from-card to-indigo-500/10 shadow-lg shadow-indigo-950/5 ring-1 ring-border/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:shadow-indigo-950/25"
      )}
    >
      <ProductImage
        image={product.image}
        category={product.category}
        alt={`${product.title} thumbnail`}
        decorative
        className={cn(
          "w-full rounded-t-xl",
          isExplore
            ? "aspect-[16/10] max-h-48 border-b border-border/60"
            : isMarketplace
              ? "aspect-video max-h-40 border-b border-border/50 transition-transform duration-300 group-hover/card:scale-[1.02]"
              : "aspect-[2.7] max-h-40"
        )}
      />

      <CardHeader
        className={cn(
          isExplore
            ? "gap-1.5 p-3 pb-2"
            : isMarketplace
              ? "gap-2 p-3 pb-2"
              : ""
        )}
      >
        <div className="flex min-h-6 items-center justify-between gap-2">
          <span className="flex min-w-0 flex-wrap items-center gap-1">
            <Badge
              variant="secondary"
              className={cn(
                "w-fit",
                (isExplore || isMarketplace) &&
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold"
              )}
            >
              {product.category}
            </Badge>

            {discounted && (
              <Badge
                variant="destructive"
                className="rounded-full px-2 py-0.5 text-[10px]"
              >
                Sale
              </Badge>
            )}
          </span>

          {hasReviews ? (
            <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Star className="size-3.5 fill-yellow-500 text-yellow-500" />
              {product.averageRating.toFixed(1)}
              <span>({product.reviewCount})</span>
            </span>
          ) : (
            <Badge
              variant="outline"
              className="shrink-0 rounded-full px-2 py-0.5 text-[10px]"
            >
              New
            </Badge>
          )}
        </div>

        <CardTitle
          className={cn(
            "line-clamp-1 pt-1.5",
            (isExplore || isMarketplace) &&
              "pt-0 text-sm leading-5 font-semibold tracking-tight"
          )}
        >
          <Link
            href={detailsHref}
            className="transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none group-hover/card:text-primary"
          >
            {product.title}
          </Link>
        </CardTitle>

        <CardDescription
          className={cn(
            "line-clamp-2",
            (isExplore || isMarketplace) &&
              "line-clamp-2 text-xs leading-[18px]"
          )}
        >
          {product.description}
        </CardDescription>
      </CardHeader>

      {visibleTags.length > 0 && (
        <CardContent
          className={cn(
            isExplore
              ? "px-3 pb-2 pt-0"
              : isMarketplace
                ? "px-3 pb-2 pt-0"
                : ""
          )}
        >
          <div className="flex flex-wrap gap-1">
            {visibleTags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className={cn(
                  "max-w-full truncate",
                  (isExplore || isMarketplace) &&
                    "rounded-full px-2 py-0.5 text-[9px] font-medium"
                )}
              >
                {tag}
              </Badge>
            ))}

            {remainingTags > 0 && (
              <Badge
                variant="outline"
                className="rounded-full px-2 py-0.5 text-[9px]"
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
          (isExplore || isMarketplace) && "gap-2 px-3 pb-3 pt-1"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-baseline gap-1.5">
            {discounted ? (
              <>
                <span className="text-base font-bold tabular-nums text-destructive">
                  {usdFormatter.format(discountPrice)}
                </span>
                <span className="text-xs tabular-nums text-muted-foreground line-through">
                  {usdFormatter.format(product.price)}
                </span>
              </>
            ) : (
              <span className="text-base font-bold tabular-nums">
                {usdFormatter.format(product.price)}
              </span>
            )}
          </span>

          {product.totalSales > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
              <TrendingUp className="size-3" />
              {product.totalSales} sold
            </span>
          )}
        </div>

        {product.seller && (
          <p className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
            <span className="truncate">{product.seller.name}</span>
            {product.seller.verified && (
              <BadgeCheck className="size-3 shrink-0 text-emerald-500" />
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
              (isExplore || isMarketplace) &&
                "h-9 rounded-lg border-primary/20 bg-primary/5 px-3 text-xs font-semibold hover:border-primary/40 hover:bg-primary hover:text-primary-foreground"
            ),
          })}
        >
          View Details
          <ArrowRight className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}
