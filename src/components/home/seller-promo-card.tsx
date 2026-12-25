import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Seller promotion card shown in the Marketplace sidebar. It links to the
 * existing seller application flow and uses no invented seller figures.
 */
export function SellerPromoCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-2xl border border-white/15 pm-gradient-cta p-5 text-center text-white shadow-pm-float",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 size-40 -translate-x-1/2 rounded-full bg-fuchsia-400/35 blur-[70px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-16 size-36 rounded-full bg-indigo-400/30 blur-[60px]"
      />

      <div className="relative flex flex-col items-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-amber-300 text-amber-950 shadow-[0_10px_25px_-10px_rgba(252,211,77,0.8)] ring-4 ring-white/10">
          <Crown aria-hidden="true" className="size-5.5" />
        </span>
        <h3 className="mt-3.5 text-lg leading-tight font-bold tracking-tight">
          Become a Seller
        </h3>
        <p className="mt-1.5 max-w-52 text-xs leading-5 text-indigo-50/80">
          Start selling your digital products today.
        </p>
        <Link
          href="/become-a-seller"
          className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-5 text-sm font-bold text-indigo-950 shadow-lg shadow-indigo-950/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-800 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          Join Now
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}
