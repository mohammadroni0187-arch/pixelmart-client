"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, BadgeCheck } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { API_URL } from "@/lib/api";
import { isAbortError } from "@/lib/products";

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
        if (typeof payload !== "object" || payload === null || !("creators" in payload) || !Array.isArray(payload.creators)) {
          throw new Error("The server returned an unexpected response.");
        }
        if (active) setState({ status: "ready", creators: payload.creators as Creator[] });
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
        <p className="text-sm text-muted-foreground">Featured creators could not be loaded.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  if (state.status === "ready" && state.creators.length === 0) {
    return (
      <div className="rounded-2xl border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
        Creators with published products will appear here.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {state.status === "loading"
        ? Array.from({ length: 3 }, (_, index) => (
            <div key={index} aria-hidden="true" className="flex items-center gap-4 rounded-2xl border bg-card p-5">
              <Skeleton className="size-14 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))
        : state.creators.map((creator) => (
            <MotionReveal key={creator.id} hover>
              <Link
                href={`/creators/${encodeURIComponent(creator.id)}`}
                className="flex h-full items-center gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <UserAvatar name={creator.name} image={creator.image} decorative className="size-14" />
                <div className="min-w-0 flex-1">
                  <h3 className="flex items-center gap-1.5 truncate font-semibold">
                    {creator.name}
                    {creator.verified && <BadgeCheck aria-label="Verified creator" className="size-4 shrink-0 text-emerald-500" />}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {creator.publishedProductCount} published {creator.publishedProductCount === 1 ? "product" : "products"}
                  </p>
                </div>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            </MotionReveal>
          ))}
    </div>
  );
}
