"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Code2,
  Download,
  Layers,
  Palette,
} from "lucide-react";

import { ProductImage } from "@/components/products/product-image";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProducts, isAbortError, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const SHOWCASE_LIMIT = 2;

/** Decorative app-style tiles that orbit the laptop, as in the reference hero. */
const FLOATING_TILES = [
  {
    icon: Code2,
    position: "left-0 top-5 sm:left-1 sm:top-8",
    rotate: "-rotate-6",
    gradient: "from-violet-500 to-indigo-600",
    motion: "animate-float",
  },
  {
    icon: Palette,
    position: "right-0 top-2 sm:right-2 sm:top-6",
    rotate: "rotate-6",
    gradient: "from-fuchsia-500 to-pink-500",
    motion: "animate-float-slow",
  },
  {
    icon: Layers,
    position: "left-0 top-[42%] sm:left-1",
    rotate: "-rotate-3",
    gradient: "from-sky-500 to-cyan-500",
    motion: "animate-float-slow",
  },
  {
    icon: Download,
    position: "right-0 top-[46%] sm:right-1",
    rotate: "rotate-6",
    gradient: "from-purple-500 to-violet-600",
    motion: "animate-float",
  },
] as const;

type ShowcaseState =
  | { status: "loading" }
  | { status: "ready"; products: Product[]; total: number }
  | { status: "error" };

/**
 * Hero visual: a CSS/SVG laptop mockup with floating app tiles and a real
 * approved product card fetched from `GET /api/products`. Loading, empty and
 * error states stay honest — no invented products, prices or statistics.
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

  const featured =
    state.status === "ready" && state.products.length > 0
      ? state.products[0]
      : null;
  const total = state.status === "ready" ? state.total : null;

  return (
    <div className="relative mx-auto w-full max-w-[33rem] pb-4 pt-2 sm:pb-12 lg:max-w-[35rem]">
      {/* Soft stage glow + orbit rings behind the laptop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-10 bottom-10 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.5),rgba(124,58,237,0.18)_45%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[52%] left-1/2 h-[86%] w-[102%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-violet-300/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[52%] left-1/2 h-[74%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-sky-300/15"
      />

      {/* Floating app tiles */}
      {FLOATING_TILES.map((tile) => {
        const Icon = tile.icon;
        return (
          <span
            key={tile.position}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute z-20 flex size-10 items-center justify-center rounded-2xl shadow-[0_16px_32px_-16px_rgba(2,6,23,0.95)] ring-1 ring-white/30 sm:size-12",
              tile.position,
              tile.rotate,
              tile.motion,
              "motion-reduce:animate-none"
            )}
          >
            <span
              className={cn(
                "flex size-full items-center justify-center rounded-2xl bg-linear-to-br ring-1 ring-white/20 ring-inset",
                tile.gradient
              )}
            >
              <Icon className="size-5 text-white sm:size-5.5" />
            </span>
          </span>
        );
      })}

      {/* Laptop */}
      <div aria-hidden="true" className="relative z-10 mx-auto w-[82%] pt-7 sm:pt-10">
        <div className="relative rounded-t-[1.1rem] border border-white/25 bg-[#080d26] p-1.5 pb-0 shadow-[0_38px_90px_-30px_rgba(2,6,23,0.95)] sm:rounded-t-[1.6rem] sm:p-2 sm:pb-0">
          <div className="relative aspect-16/10 overflow-hidden rounded-t-[0.8rem] ring-1 ring-white/10 sm:rounded-t-[1.15rem]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_28%_18%,rgba(59,130,246,0.55),transparent_55%),radial-gradient(ellipse_at_76%_72%,rgba(168,85,247,0.65),transparent_58%),linear-gradient(135deg,#060a24_0%,#121443_52%,#2b1168_100%)]" />
            <div className="absolute inset-0 grid-lines opacity-30" />
            <div className="absolute -bottom-1/3 left-1/2 h-[85%] w-[110%] -translate-x-1/2 rounded-[50%] border border-violet-300/25 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.3),transparent_65%)]" />
            <div className="absolute top-1/2 left-1/2 size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            <div className="absolute top-[22%] right-[18%] size-1.5 rounded-full bg-sky-300 shadow-[0_0_12px_4px_rgba(125,211,252,0.7)]" />
            <div className="absolute top-[46%] left-[16%] size-1 rounded-full bg-fuchsia-300 shadow-[0_0_10px_3px_rgba(240,171,252,0.7)]" />

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-3">
              <span className="relative flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-violet-400 via-fuchsia-500 to-indigo-500 text-3xl font-black tracking-tight text-white shadow-[0_0_48px_rgba(167,139,250,0.85)] ring-1 ring-white/40 sm:size-20 sm:rounded-[1.5rem] sm:text-5xl">
                P
              </span>
              <span className="text-[8px] font-bold tracking-[0.34em] text-white/70 uppercase sm:text-[10px]">
                PixelMart
              </span>
            </div>
          </div>
        </div>

        {/* Hinge + metallic base */}
        <div className="relative -mx-[7%] h-3.5 overflow-hidden rounded-b-[1.1rem] bg-linear-to-b from-slate-200 via-slate-400 to-slate-600 shadow-[0_26px_40px_-18px_rgba(2,6,23,0.95)] sm:h-4 sm:rounded-b-[1.4rem]">
          <span className="absolute top-0 left-1/2 h-1.5 w-14 -translate-x-1/2 rounded-b-full bg-slate-700/70 sm:w-20" />
          <span className="absolute inset-x-8 bottom-0.5 h-px bg-white/40" />
        </div>
      </div>

      {/* Live marketplace pill (real total) */}
      <div className="relative z-20 mt-5 flex justify-center sm:absolute sm:bottom-4 sm:left-0 sm:mt-0 sm:justify-start">
        {state.status === "loading" && (
          <Skeleton className="h-7 w-32 rounded-full border border-white/10 bg-white/10" />
        )}
        {state.status === "error" && (
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-300/25 bg-rose-500/15 px-3 text-[11px] font-medium text-rose-100 backdrop-blur">
            <AlertCircle aria-hidden="true" className="size-3.5" />
            Live listings unavailable
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="font-semibold text-white underline decoration-white/50 underline-offset-2 transition-colors hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              Retry
            </button>
          </span>
        )}
        {state.status === "ready" && state.total === 0 && (
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 text-[11px] font-medium text-white/80 backdrop-blur">
            New products coming soon
          </span>
        )}
        {featured && total !== null && (
          <span className="inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 text-[11px] font-semibold text-white/85 shadow-[0_10px_25px_-16px_rgba(2,6,23,0.9)] backdrop-blur-md">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            {total} live product{total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {/* Real product card — overlaps the laptop base on desktop */}
      {state.status === "loading" && (
        <div
          aria-hidden="true"
          className="relative z-30 mx-auto mt-4 flex w-full max-w-xs items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-xl sm:absolute sm:right-0 sm:bottom-0 sm:mt-0 sm:w-56"
        >
          <Skeleton className="size-11 shrink-0 rounded-xl bg-white/15" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-full bg-white/15" />
            <Skeleton className="h-3 w-2/3 bg-white/15" />
          </div>
        </div>
      )}

      {featured && (
        <div className="relative z-30 mx-auto mt-4 flex w-full max-w-xs animate-float-slow items-center gap-3 rounded-2xl border border-white/15 bg-[#0b1230]/85 p-2.5 text-left shadow-[0_24px_50px_-22px_rgba(2,6,23,0.95)] backdrop-blur-xl motion-reduce:animate-none sm:absolute sm:right-0 sm:bottom-0 sm:mt-0 sm:w-56">
          <ProductImage
            image={featured.image}
            category={featured.category}
            alt={`${featured.title} thumbnail`}
            variant="compact"
            decorative
            className="size-11 rounded-xl text-base shadow-sm ring-1 ring-white/20"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-white">
              {featured.title}
            </span>
            <span className="mt-1 flex items-center justify-between gap-2 text-[10px] text-white/60">
              <span className="truncate">{featured.category}</span>
              <span className="shrink-0 text-xs font-bold text-white tabular-nums">
                {usdFormatter.format(featured.price)}
              </span>
            </span>
          </span>
        </div>
      )}
    </div>
  );
};

export default HeroShowcase;
