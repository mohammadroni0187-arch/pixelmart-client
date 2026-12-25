"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, LoaderCircle, Sparkles, Star } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { ProductImage } from "@/components/products/product-image";
import { Input } from "@/components/ui/input";
import { fetchRecommendations, type RecommendedProduct } from "@/lib/ai-recommendations";
import { formatCartPrice } from "@/lib/cart";

type ResultState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; products: RecommendedProduct[]; message?: string };

export function AIRecommendations() {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<ResultState>({ status: "idle" });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setState({ status: "error", message: "Describe what you are looking for." });
      return;
    }
    setState({ status: "loading" });
    const toastId = toast.loading("Finding recommended products...");
    try {
      const result = await fetchRecommendations(trimmed);
      setState({
        status: "ready",
        products: result.recommendations ?? [],
        message: result.message,
      });
      const count = result.recommendations?.length ?? 0;
      toast[count > 0 ? "success" : "info"](
        count > 0
          ? `Found ${count} recommendation${count === 1 ? "" : "s"}.`
          : (result.message ?? "No close matches found."),
        { id: toastId }
      );
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Recommendations are unavailable. Please try again.";
      setState({
        status: "error",
        message,
      });
      toast.error(message, { id: toastId });
    }
  };

  return (
    <div className="relative isolate overflow-hidden rounded-3xl border border-primary/12 bg-card/85 p-5 shadow-pm-card backdrop-blur-sm sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-20 size-72 rounded-full bg-violet-500/12 blur-[100px] dark:bg-violet-500/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-20 size-72 rounded-full bg-sky-400/10 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom_right,black,transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent"
      />

      <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
        <div className="max-w-xl">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-pm-brand ring-1 ring-white/25">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/[0.07] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-primary uppercase sm:text-xs">
              AI-powered discovery
            </span>
          </div>
          <h3 className="mt-4 text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Find your next favorite{" "}
            <span className="pm-text-gradient">with AI</span>
          </h3>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            Tell us what you need. Suggestions are selected only from approved
            PixelMart products.
          </p>
        </div>

        <div className="rounded-2xl border border-primary/12 bg-linear-to-br from-primary/[0.06] via-card to-accent/40 p-3 shadow-[0_18px_45px_-35px_rgba(76,29,149,0.65)] sm:p-4">
          <form onSubmit={(event) => void submit(event)}>
            <label
              className="mb-2 block text-sm font-semibold text-foreground"
              htmlFor="ai-product-query"
            >
              What are you looking for?
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="ai-product-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={400}
                placeholder="e.g. A minimal portfolio template for a photographer"
                disabled={state.status === "loading"}
                className="h-12 min-w-0 flex-1 rounded-xl border-border/70 bg-background px-4 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:ring-primary/20"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-pm-brand transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-w-44"
                disabled={state.status === "loading"}
              >
                {state.status === "loading" ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin motion-reduce:animate-none"
                  />
                ) : (
                  <Sparkles aria-hidden="true" className="size-4" />
                )}
                {state.status === "loading"
                  ? "Searching…"
                  : "Get recommendations"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {state.status === "loading" && (
        <p
          role="status"
          className="relative mt-6 rounded-xl border border-primary/15 bg-primary/[0.06] p-3 text-center text-sm text-muted-foreground"
        >
          Checking approved products for the best matches…
        </p>
      )}
      {state.status === "error" && (
        <p
          role="alert"
          className="relative mt-6 rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-center text-sm text-destructive"
        >
          {state.message}
        </p>
      )}
      {state.status === "ready" && state.products.length === 0 && (
        <p
          role="status"
          className="relative mt-6 rounded-xl border border-primary/15 bg-primary/[0.06] p-4 text-center text-sm text-muted-foreground"
        >
          {state.message ??
            "No close matches found. Try a different description or browse all products."}
        </p>
      )}
      {state.status === "ready" && state.products.length > 0 && (
        <div className="relative mt-7 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {state.products.map((product) => (
            <MotionReveal key={product._id} className="h-full min-w-0">
              <Link
                href={`/products/${encodeURIComponent(product._id)}`}
                className="group flex h-full flex-col rounded-2xl border border-border/70 bg-card p-2.5 text-card-foreground shadow-pm-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-pm-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative overflow-hidden rounded-xl bg-muted ring-1 ring-inset ring-border/50">
                  <ProductImage
                    image={product.image}
                    category={product.category}
                    seed={product._id}
                    mockup
                    alt={`${product.title} thumbnail`}
                    decorative
                    className="aspect-16/10 w-full transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    patternClassName="[background-size:12px_12px]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/5"
                  />
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex max-w-[72%] truncate rounded-full bg-black/50 px-2.5 py-1 text-[10px] leading-none font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
                    {product.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-1.5 pt-3 pb-0.5">
                  <h4 className="line-clamp-2 min-h-10 text-[15px] leading-5 font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {product.title}
                  </h4>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="text-lg leading-none font-bold tracking-tight text-foreground tabular-nums">
                      {formatCartPrice(product.price, "USD")}
                    </span>
                    {product.reviewCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-1 text-[11px] font-semibold text-foreground">
                        <Star
                          aria-hidden="true"
                          className="size-3.5 fill-amber-400 text-amber-400"
                        />
                        {product.averageRating.toFixed(1)} ({product.reviewCount})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        View
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                        />
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </MotionReveal>
          ))}
        </div>
      )}
    </div>
  );
}
