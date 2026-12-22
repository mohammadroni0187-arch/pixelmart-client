"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Root error boundary. Any uncaught render/data error below the root layout
 * lands here instead of a blank page.
 *
 * The raw error is logged for developers but NEVER rendered — stack traces
 * and messages can contain internal details that must not reach the browser.
 */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[pixelmart] unhandled route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle aria-hidden="true" className="size-6" />
        </span>

        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-destructive/80 uppercase">
            Something went wrong
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            We hit an unexpected error
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your data is safe. Try reloading this page — if it keeps failing,
            head back to the marketplace and try again in a moment.
          </p>
          {error.digest && (
            <p className="mt-3 text-xs text-muted-foreground">
              Reference: <span className="font-mono">{error.digest}</span>
            </p>
          )}
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button type="button" variant="outline" onClick={() => reset()}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            <ArrowLeft aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
