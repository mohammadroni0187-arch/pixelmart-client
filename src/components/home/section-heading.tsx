import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

/** Outlined pill action used on the marketplace-style section header. */
export const sectionActionClass =
  "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary/40 bg-card/70 px-5 text-xs font-bold text-primary shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-pm-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-sm";

/** Quiet "View All →" link used by the compact shelf headings. */
export const sectionLinkClass =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm";

/**
 * Reference-style home section header: an optional lavender eyebrow pill
 * above a bold display title, supporting copy below, and a right-aligned
 * outline pill action or quiet text link.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
  titleClassName,
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
  titleClassName?: string;
}) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-x-6 gap-y-4",
        centered && "flex-col items-center justify-center text-center",
        className
      )}
    >
      <div className={cn("min-w-0", centered && "mx-auto")}>
        {eyebrow ? (
          <p
            className={cn(
              "mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-[11px] leading-none font-bold tracking-[0.09em] text-primary uppercase",
              centered && "justify-center"
            )}
          >
            <Sparkles aria-hidden="true" className="size-3.5" />
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={id}
          className={cn(
            "text-[1.65rem] leading-[1.12] font-extrabold tracking-[-0.03em] text-foreground sm:text-[2rem]",
            titleClassName
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-[15px]",
              centered && "mx-auto"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <div
          className={cn(
            "flex shrink-0 items-center gap-2",
            centered && "justify-center"
          )}
        >
          {action}
        </div>
      ) : null}
    </div>
  );
}
