"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Flame } from "lucide-react";

import { ProductCard } from "@/components/products/product-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProducts, isAbortError, type Product } from "@/lib/products";

const TRENDING_LIMIT = 4;

type TrendingState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; products: Product[] };

/**
 * "Trending now" strip: the best-selling approved products, fetched live from
 * `GET /api/products?sort=best_selling`. Skeletons while loading and an
 * honest error frame when the API is unreachable — never placeholder data.
 */
export function TrendingProducts() {
  const [state, setState] = useState<TrendingState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchProducts(
      { sort: "best_selling", limit: TRENDING_LIMIT },
      controller.signal
    )
      .then((response) => {
        if (!active) return;
        setState({ status: "ready", products: response.products });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        setState({ status: "error" });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  if (state.status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-10 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">
          Trending products can&apos;t be loaded right now.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Try again
        </Button>
      </div>
    );
  }

  const products = state.status === "ready" ? state.products : [];

  if (state.status === "ready" && products.length === 0) {
    return (
      <div className="rounded-2xl border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
        No approved products yet — check back soon.
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {state.status === "loading"
          ? Array.from({ length: TRENDING_LIMIT }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="space-y-3 rounded-2xl border bg-card p-4"
              >
                <Skeleton className="aspect-16/10 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
            ))
          : products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href="/products?sort=best_selling"
          className={buttonVariants({
            variant: "outline",
            className: "gap-2",
          })}
        >
          <Flame aria-hidden="true" className="size-4" />
          See all best sellers
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}
