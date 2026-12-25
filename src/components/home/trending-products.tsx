"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Flame } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import {
  ProductShelfCard,
  ProductShelfSkeleton,
  shelfGridClass,
} from "@/components/home/product-shelf-card";
import { Button } from "@/components/ui/button";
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

  const loading = state.status === "loading";
  const products = state.status === "ready" ? state.products : [];
  const gridClassName = shelfGridClass();

  if (state.status === "ready" && products.length === 0) {
    return (
      <div className="rounded-2xl border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
        No approved products yet — check back soon.
      </div>
    );
  }

  return (
    <div>
      <div aria-busy={loading} className={gridClassName}>
        {loading ? (
          <>
            <span className="sr-only">Loading trending products…</span>
            {Array.from({ length: TRENDING_LIMIT }, (_, index) => (
              <div key={index} className="h-full min-w-0">
                <ProductShelfSkeleton />
              </div>
            ))}
          </>
        ) : (
          products.map((product, index) => (
            <MotionReveal
              key={product._id}
              delay={Math.min(index, 3) * 0.06}
              className="h-full min-w-0"
            >
              <ProductShelfCard product={product} />
            </MotionReveal>
          ))
        )}
      </div>

      <div className="mt-7 flex justify-center">
        <Link
          href="/products?sort=best_selling"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-primary/30 bg-card px-5 text-sm font-semibold text-primary shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground hover:shadow-pm-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          <Flame aria-hidden="true" className="size-4" />
          Explore trending
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}
