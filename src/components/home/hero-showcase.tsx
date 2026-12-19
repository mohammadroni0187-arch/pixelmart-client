"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryArt } from "@/lib/category-art";
import { fetchProducts, isAbortError, type Product } from "@/lib/products";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const SHOWCASE_LIMIT = 4;

type ShowcaseState =
  | { status: "loading" }
  | { status: "ready"; products: Product[]; total: number }
  | { status: "error" };

/**
 * Hero side panel that renders a few real products from
 * `GET /api/products`. It shows skeletons while loading and an honest error
 * state when the API is unreachable — no placeholder product data.
 */
const HeroShowcase = () => {
  const [state, setState] = useState<ShowcaseState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchProducts({ limit: SHOWCASE_LIMIT }, controller.signal)
      .then((response) => {
        if (!active) return;
        setState({
          status: "ready",
          products: response.products,
          total: response.pagination.total,
        });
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

  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      {/* Decorative floating pills (value props, not product claims). */}
      <div
        aria-hidden="true"
        className="absolute -top-5 -left-4 z-10 hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 shadow-lg backdrop-blur lg:flex"
      >
        <ShieldCheck className="size-3.5 text-emerald-300" />
        Hand-approved listings
      </div>
      <div
        aria-hidden="true"
        className="absolute -right-4 -bottom-5 z-10 hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 shadow-lg backdrop-blur lg:flex"
      >
        <Sparkles className="size-3.5 text-amber-300" />
        USD pricing
      </div>

      <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-3 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2 px-2 pt-1 pb-2.5">
          <span className="flex items-center gap-2 text-[11px] font-semibold tracking-widest text-white/60 uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            Live on PixelMart
          </span>
          {state.status === "ready" && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs tabular-nums text-white/70">
              {state.total} product{state.total === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <ul className="space-y-1">
          {state.status === "loading" &&
            Array.from({ length: SHOWCASE_LIMIT }, (_, index) => (
              <li key={index} className="flex items-center gap-3 rounded-2xl px-2 py-2.5">
                <Skeleton className="size-11 shrink-0 rounded-xl bg-white/10" />
                <span className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-3/4 bg-white/10" />
                  <Skeleton className="h-3 w-1/3 bg-white/10" />
                </span>
                <Skeleton className="h-4 w-14 rounded bg-white/10" />
              </li>
            ))}

          {state.status === "ready" &&
            state.products.map((product) => {
              const art = categoryArt(product.category);
              return (
                <li key={product._id}>
                  <div className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-white/5">
                    <span
                      aria-hidden="true"
                      className={`relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-sm font-bold text-white shadow-inner ${art.gradient}`}
                    >
                      <span className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.45),transparent_55%)]" />
                      <span className="relative drop-shadow-sm">
                        {art.initial}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-white">
                        {product.title}
                      </span>
                      <span className="block truncate text-xs text-white/50">
                        {art.label}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-white">
                      {usdFormatter.format(product.price)}
                    </span>
                  </div>
                </li>
              );
            })}

          {state.status === "ready" && state.products.length === 0 && (
            <li className="rounded-2xl bg-white/5 px-4 py-8 text-center text-sm text-white/60">
              No products have been approved yet.
            </li>
          )}

          {state.status === "error" && (
            <li className="flex flex-col items-center gap-3 rounded-2xl bg-white/5 px-4 py-8 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white/70">
                <AlertCircle className="size-5" aria-hidden="true" />
              </span>
              <p className="text-sm text-white/60">
                Products can&apos;t be loaded right now.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Try again
              </Button>
            </li>
          )}
        </ul>

        <div className="mt-2 border-t border-white/10 px-2 pt-3 pb-1">
          <Link
            href="/products"
            className="group flex items-center justify-between text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Browse all products
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HeroShowcase;
