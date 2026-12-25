"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { ProductImage } from "@/components/products/product-image";
import { Button } from "@/components/ui/button";
import { fetchProducts, isAbortError, type Product } from "@/lib/products";

const RECENT_LIMIT = 6;
/** Products published within this window get a "New" pill. */
const FRESH_WINDOW_MS = 1000 * 60 * 60 * 24 * 30;

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

interface RecentItem {
  product: Product;
  isFresh: boolean;
}

type RecentState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; items: RecentItem[] };

function formatAddedDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormatter.format(date);
}

/** Compact horizontal cards: 1-up mobile, 2-up tablet, 3-up desktop. */
const GRID_CLASS = "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

/**
 * "Recently Added" strip: the newest approved products fetched live from
 * `GET /api/products?sort=newest`. Real data only — skeletons while loading,
 * an honest empty state and a retry frame if the API is unreachable.
 */
export function RecentlyAdded() {
  const [state, setState] = useState<RecentState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchProducts({ sort: "newest", limit: RECENT_LIMIT }, controller.signal)
      .then(({ products }) => {
        if (!active) return;
        const now = Date.now();
        const items = products.slice(0, RECENT_LIMIT).map((product) => {
          const created = Date.parse(product.createdAt);
          const isFresh =
            Number.isFinite(created) &&
            now >= created &&
            now - created <= FRESH_WINDOW_MS;
          return { product, isFresh };
        });
        setState({ status: "ready", items });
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
          Recently added products can&apos;t be loaded right now.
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

  if (state.status === "ready" && state.items.length === 0) {
    return (
      <div className="rounded-2xl border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
        Newly approved products will appear here as soon as they are
        published.
      </div>
    );
  }

  const loading = state.status === "loading";

  return (
    <ul
      aria-busy={loading}
      className={`grid auto-rows-fr gap-4 sm:gap-5 ${GRID_CLASS}`}
    >
      {loading ? (
        <>
          <li className="sr-only">Loading recently added products…</li>
          {Array.from({ length: RECENT_LIMIT }, (_, index) => (
            <li key={index} aria-hidden="true" className="min-w-0">
              <div className="flex h-full items-center gap-3.5 rounded-2xl border border-border/70 bg-card/85 p-3 shadow-sm sm:gap-4 sm:p-3.5">
                <div className="h-20 w-24 shrink-0 animate-pulse rounded-xl bg-muted sm:h-24 sm:w-28" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-11/12 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="flex items-center justify-between pt-1">
                    <div className="h-5 w-16 animate-pulse rounded bg-muted" />
                    <div className="size-7 animate-pulse rounded-full bg-muted" />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </>
      ) : (
        state.status === "ready" &&
        state.items.map(({ product, isFresh }, index) => {
          const detailsHref = `/products/${encodeURIComponent(product._id)}`;
          const discountPrice =
            typeof product.discountPrice === "number" &&
            product.discountPrice > 0 &&
            product.discountPrice < product.price
              ? product.discountPrice
              : null;
          const addedLabel = formatAddedDate(product.createdAt);

          return (
            <li key={product._id} className="min-w-0">
              <MotionReveal
                delay={Math.min(index, 5) * 0.04}
                className="h-full min-w-0"
              >
                <Link
                  href={detailsHref}
                  className="group flex h-full items-center gap-3.5 rounded-2xl border border-border/70 bg-card/90 p-3 shadow-pm-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-pm-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:gap-4 sm:p-3.5"
                >
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-inset ring-border/50 sm:h-24 sm:w-28">
                    <ProductImage
                      image={product.image}
                      category={product.category}
                      seed={product._id}
                      mockup
                      alt={`${product.title} thumbnail`}
                      decorative
                      className="size-full transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      patternClassName="[background-size:12px_12px]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-transparent"
                    />
                    {isFresh && (
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] leading-none font-bold tracking-wide text-white uppercase shadow-sm ring-1 ring-white/25">
                        New
                      </span>
                    )}
                  </div>

                  <span className="flex min-w-0 flex-1 flex-col self-stretch py-0.5">
                    <span className="flex items-center gap-1.5 text-[11px] leading-4 font-medium tracking-wide text-muted-foreground">
                      <span className="truncate">{product.category}</span>
                      {addedLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0">{addedLabel}</span>
                        </>
                      )}
                    </span>
                    <span className="mt-1 line-clamp-2 text-[15px] leading-5 font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                      {product.title}
                    </span>
                    <span className="mt-auto flex items-center justify-between gap-2 pt-3">
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        {discountPrice !== null ? (
                          <>
                            <span className="text-lg leading-none font-bold tracking-tight text-foreground tabular-nums">
                              {usdFormatter.format(discountPrice)}
                            </span>
                            <span className="text-[11px] leading-none font-medium text-muted-foreground line-through tabular-nums">
                              {usdFormatter.format(product.price)}
                            </span>
                          </>
                        ) : (
                          <span className="text-lg leading-none font-bold tracking-tight text-foreground tabular-nums">
                            {usdFormatter.format(product.price)}
                          </span>
                        )}
                      </span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/70 text-muted-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground motion-reduce:transition-none">
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        />
                      </span>
                    </span>
                  </span>
                </Link>
              </MotionReveal>
            </li>
          );
        })
      )}
    </ul>
  );
}
