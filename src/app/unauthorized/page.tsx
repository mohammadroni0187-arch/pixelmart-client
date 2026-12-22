import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home, Lock, ShieldAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Access denied | PixelMart",
  description: "You don't have permission to open this page.",
};

/**
 * Standalone 403 page. The dashboards render an inline access-denied panel
 * when the signed-in role doesn't match, so this route exists for direct
 * navigation and for any future server-side redirect into it.
 */
export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <ShieldAlert aria-hidden="true" className="size-6" />
        </span>

        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Error 403
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            You don&apos;t have access to this page
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This area is reserved for a specific role. If you think you should
            have access, sign in with the right account or contact support.
          </p>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className={buttonVariants({ variant: "default", className: "gap-2" })}
          >
            <Home aria-hidden="true" />
            Back to home
          </Link>
          <Link
            href="/login"
            className={buttonVariants({ variant: "outline", className: "gap-2" })}
          >
            <Lock aria-hidden="true" />
            Switch account
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "ghost", className: "gap-2" })}
          >
            Contact support
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
