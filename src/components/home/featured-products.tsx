"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
        <AlertCircle aria-hidden="true" className="size-5 text-destructive" />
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

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {state.status === "loading"
        ? Array.from({ length: FEATURED_LIMIT }, (_, index) => (
            <div key={index} aria-hidden="true" className="space-y-3 rounded-2xl border bg-card p-4">
              <Skeleton className="aspect-16/10 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          ))
        : state.products.map((product) => (
            <MotionReveal key={product._id} hover>
              <ProductCard product={product} />
            </MotionReveal>
          ))}
    </div>
  );
}
