"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { LoaderCircle, Sparkles, Star } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { ProductImage } from "@/components/products/product-image";
import { Button } from "@/components/ui/button";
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
    <div className="relative isolate overflow-hidden rounded-3xl border border-indigo-500/20 bg-card/85 p-5 shadow-[0_24px_70px_-40px_rgba(79,70,229,0.55)] backdrop-blur-md sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-violet-500/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-20 size-72 rounded-full bg-indigo-500/10 blur-[110px]"
      />

      <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
        <div className="max-w-xl">
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500/20 via-violet-500/15 to-fuchsia-500/10 text-indigo-700 shadow-sm ring-1 ring-indigo-500/20 dark:text-indigo-200">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <span className="inline-flex rounded-full border border-indigo-500/20 bg-indigo-500/5 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-indigo-700 uppercase dark:text-indigo-200">
              AI-powered discovery
            </span>
          </div>
          <h3 className="mt-5 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl lg:text-4xl">
            Find your next favorite{" "}
            <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-300 dark:to-fuchsia-300">
              with AI
            </span>
          </h3>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            Tell us what you need. Suggestions are selected only from approved
            PixelMart products.
          </p>
        </div>

        <div className="rounded-2xl border border-border/70 bg-background/55 p-3 shadow-sm shadow-indigo-950/5 backdrop-blur sm:p-4">
          <form onSubmit={(event) => void submit(event)}>
            <label
              className="mb-2 block text-sm font-medium text-foreground"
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
                className="h-12 min-w-0 flex-1 rounded-xl border-border/80 bg-background/85 px-4 shadow-inner shadow-indigo-950/5 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
              />
              <Button
                type="submit"
                className="h-12 shrink-0 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-5 text-white shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 hover:from-indigo-500 hover:to-violet-500 sm:min-w-44"
                disabled={state.status === "loading"}
              >
                {state.status === "loading" ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <Sparkles aria-hidden="true" />
                )}
                {state.status === "loading"
                  ? "Searching…"
                  : "Get recommendations"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {state.status === "loading" && (
        <p
          role="status"
          className="relative mt-6 rounded-xl border border-indigo-500/15 bg-indigo-500/5 p-3 text-center text-sm text-muted-foreground"
        >
          Checking approved products for the best matches…
        </p>
      )}
      {state.status === "error" && (
        <p
          role="alert"
          className="relative mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-center text-sm text-destructive"
        >
          {state.message}
        </p>
      )}
      {state.status === "ready" && state.products.length === 0 && (
        <p
          role="status"
          className="relative mt-6 rounded-xl border border-indigo-500/15 bg-muted/20 p-4 text-center text-sm text-muted-foreground"
        >
          {state.message ?? "No close matches found. Try a different description or browse all products."}
        </p>
      )}
      {state.status === "ready" && state.products.length > 0 && (
        <div className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.products.map((product) => (
            <MotionReveal key={product._id} hover>
              <Link href={`/products/${encodeURIComponent(product._id)}`} className="block overflow-hidden rounded-2xl border border-border/70 bg-background shadow-sm transition-all hover:border-indigo-500/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <ProductImage image={product.image} category={product.category} alt={`${product.title} thumbnail`} decorative className="aspect-16/10" />
                <div className="p-4">
                  <p className="text-xs font-medium text-muted-foreground">{product.category}</p>
                  <h4 className="mt-1 line-clamp-1 font-semibold">{product.title}</h4>
                  <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold tabular-nums">{formatCartPrice(product.price, "USD")}</span>
                    {product.reviewCount > 0 && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star aria-hidden="true" className="size-3.5 fill-current text-yellow-500" />
                        {product.averageRating.toFixed(1)} ({product.reviewCount})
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
