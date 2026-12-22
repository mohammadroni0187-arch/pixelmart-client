import Link from "next/link";
import { ArrowLeft, Compass, MapPin } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

/**
 * Root 404 — rendered for any route that doesn't exist (and for `notFound()`
 * thrown outside a nested segment that defines its own `not-found.tsx`).
 */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Compass aria-hidden="true" className="size-6" />
        </span>

        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Error 404
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The link may be broken, or the product or page may have been
            removed. Try searching the marketplace instead.
          </p>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className={buttonVariants({ variant: "default" })}
          >
            <Compass aria-hidden="true" />
            Browse products
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft aria-hidden="true" />
            Go home
          </Link>
        </div>

        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin aria-hidden="true" className="size-3.5" />
          Looking for a specific item? Use the search on the Explore page.
        </p>
      </div>
    </div>
  );
}
