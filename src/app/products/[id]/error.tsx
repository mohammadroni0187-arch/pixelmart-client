"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";

export default function ProductDetailError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle aria-hidden="true" className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Couldn&apos;t load product
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn&apos;t fetch this product right now. Please try again.
          </p>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button type="button" variant="outline" onClick={() => reset()}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/products"
            className={buttonVariants({ variant: "ghost" })}
          >
            <ArrowLeft aria-hidden="true" />
            Back to products
          </Link>
        </div>
      </div>
    </div>
  );
}
