"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import {
  ProductShelfCard,
  ProductShelfSkeleton,
  shelfGridClass,
} from "@/components/home/product-shelf-card";
import { Button } from "@/components/ui/button";
import { fetchProducts, isAbortError, type Product } from "@/lib/products";

const FEATURED_LIMIT = 6;

type FeaturedState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; products: Product[] };

export function FeaturedProducts() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FeaturedState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetchProducts({ sort: "newest", limit: FEATURED_LIMIT }, controller.signal)
      .then(({ products }) => {
        if (active) setState({ status: "ready", products: products.slice(0, FEATURED_LIMIT) });
      })
      .catch((cause: unknown) => {
        if (active && !isAbortError(cause)) setState({ status: "error" });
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
        <p className="text-sm text-muted-foreground">Featured products could not be loaded.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  if (state.status === "ready" && state.products.length === 0) {
    return (
      <div className="rounded-2xl border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
        No approved products are available yet.
      </div>
    );
  }

  const loading = state.status === "loading";
  const products = state.status === "ready" ? state.products : [];
  const gridClassName = shelfGridClass();

  return (
    <div aria-busy={loading} className={gridClassName}>
      {loading ? (
        <>
          <span className="sr-only">Loading featured products…</span>
          {Array.from({ length: FEATURED_LIMIT }, (_, index) => (
            <div key={index} className="h-full min-w-0">
              <ProductShelfSkeleton />
            </div>
          ))}
        </>
      ) : (
        products.map((product, index) => (
          <MotionReveal
            key={product._id}
            delay={Math.min(index, 5) * 0.05}
            className="h-full min-w-0"
          >
            <ProductShelfCard product={product} />
          </MotionReveal>
        ))
      )}
    </div>
  );
}
