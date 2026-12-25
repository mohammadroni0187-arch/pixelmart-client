"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, BadgeCheck, Layers } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { API_URL } from "@/lib/api";
import { isAbortError } from "@/lib/products";
import { cn } from "@/lib/utils";

interface Creator {
  id: string;
  name: string;
  image: string | null;
  verified: boolean;
  publishedProductCount: number;
}

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; creators: Creator[] };

const CARD_SHELL =
  "relative flex h-full min-w-0 items-center gap-4 overflow-hidden rounded-2xl border border-[#e2dff5] bg-linear-to-r from-white via-white to-[#f4f1ff] p-4 shadow-[0_18px_46px_-34px_rgba(76,29,149,0.45)] transition-all duration-300 sm:gap-5 sm:p-5 dark:border-border/70 dark:from-card dark:via-card dark:to-accent/30";

/**
 * Creator spotlight beside the section heading. Fetches the public featured
 * creator list and renders only real approved creators — loading skeletons,
 * an honest empty state and a retry frame when the API is unavailable.
 */
export function FeaturedCreators() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetch(`${API_URL}/api/products/creators/featured`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error("Creator list is unavailable.");
        if (
          typeof payload !== "object" ||
          payload === null ||
          !("creators" in payload) ||
          !Array.isArray(payload.creators)
        ) {
          throw new Error("The server returned an unexpected response.");
        }
        if (active) {
          setState({ status: "ready", creators: payload.creators as Creator[] });
        }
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
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/25 bg-card/85 px-4 py-12 text-center shadow-pm-card">
        <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/15">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">
          Featured creators could not be loaded.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (state.status === "ready" && state.creators.length === 0) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card/80 px-4 py-12 text-center text-sm text-muted-foreground shadow-pm-card">
        Creators with published products will appear here.
      </div>
    );
  }

  const loading = state.status === "loading";
  const creators = state.status === "ready" ? state.creators : [];
  const count = loading ? 2 : creators.length;
  const gridClass = cn(
    "grid auto-rows-fr gap-4 sm:gap-5",
    count === 1 ? "grid-cols-1" : "sm:grid-cols-2"
  );

  return (
    <div aria-busy={loading} className={gridClass}>
      {loading ? (
        <>
          <span className="sr-only">Loading featured creators…</span>
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} aria-hidden="true" className={CARD_SHELL}>
              <Skeleton className="size-16 shrink-0 rounded-full ring-2 ring-border/50 sm:size-[4.5rem]" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-6 w-36 rounded-full" />
              </div>
              <Skeleton className="size-10 shrink-0 rounded-full" />
            </div>
          ))}
        </>
      ) : (
        creators.map((creator, index) => (
          <MotionReveal
            key={creator.id}
            delay={Math.min(index, 5) * 0.05}
            className="h-full min-w-0"
          >
            <Link
              href={`/creators/${encodeURIComponent(creator.id)}`}
              className={cn(
                CARD_SHELL,
                "group hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_24px_52px_-30px_rgba(79,70,229,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                creators.length === 1 && "sm:p-6"
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-violet-500/10 blur-3xl"
              />
              <span className="relative shrink-0">
                <span
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-full bg-linear-to-br from-indigo-500/50 via-fuchsia-500/25 to-sky-400/50 blur-[3px]"
                />
                <UserAvatar
                  name={creator.name}
                  image={creator.image}
                  decorative
                  className="relative size-16 text-xl shadow-sm ring-2 ring-card sm:size-[4.5rem]"
                />
              </span>

              <div className="relative min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h3 className="truncate text-base font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-lg">
                    {creator.name}
                  </h3>
                  {creator.verified && (
                    <BadgeCheck
                      aria-label="Verified creator"
                      className="size-4.5 shrink-0 text-emerald-500"
                    />
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                    <Layers aria-hidden="true" className="size-3.5 shrink-0" />
                    {creator.publishedProductCount} published{" "}
                    {creator.publishedProductCount === 1
                      ? "product"
                      : "products"}
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Creator on PixelMart
                  </span>
                </div>
              </div>

              <div className="relative flex shrink-0 items-center gap-2">
                <span className="hidden text-xs font-bold text-primary sm:inline">
                  View profile
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-card text-primary shadow-sm transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground motion-reduce:transition-none">
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  />
                </span>
              </div>
            </Link>
          </MotionReveal>
        ))
      )}
    </div>
  );
}
