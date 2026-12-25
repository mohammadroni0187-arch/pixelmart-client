import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  /** Where the logo links to. Defaults to the home page. */
  href?: string;
  /** Use light wordmark text on dark footer/panel surfaces. */
  inverted?: boolean;
  className?: string;
  markClassName?: string;
  onClick?: () => void;
}

/**
 * Shared PixelMart brand mark + wordmark. Used by the floating navbar and the
 * dark footer; future auth and dashboard shells can reuse the same lockup.
 */
export function BrandLogo({
  href = "/",
  inverted = false,
  className,
  markClassName,
  onClick,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="PixelMart home"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pm-gradient-brand relative flex size-9 items-center justify-center overflow-hidden rounded-2xl text-white shadow-pm-brand ring-1 ring-white/25 transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-[1.03] motion-reduce:transition-none",
          markClassName
        )}
      >
        <span className="absolute inset-x-0 top-0 h-px bg-white/40" />
        <ShoppingBag className="relative size-[1.15rem]" strokeWidth={2.25} />
      </span>
      <span
        className={cn(
          "font-heading text-[1.2rem] leading-none font-bold tracking-[-0.035em]",
          inverted ? "text-white" : "text-foreground"
        )}
      >
        Pixel
        <span className={inverted ? "text-violet-300" : "text-primary"}>
          Mart
        </span>
      </span>
    </Link>
  );
}
