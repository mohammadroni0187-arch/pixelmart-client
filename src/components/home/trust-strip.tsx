import { Globe2, Headset, ShieldCheck, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

const TRUST_ITEMS = [
  {
    title: "Instant Access",
    description: "Get your products instantly",
    icon: Zap,
    tone: "bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300",
  },
  {
    title: "Secure & Reliable",
    description: "Approved listings and safe checkout",
    icon: ShieldCheck,
    tone: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  {
    title: "Support When Needed",
    description: "Reach out through our contact page",
    icon: Headset,
    tone: "bg-fuchsia-500/12 text-fuchsia-600 dark:bg-fuchsia-400/15 dark:text-fuchsia-300",
  },
  {
    title: "Built for Creators",
    description: "Independent digital work in one place",
    icon: Globe2,
    tone: "bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300",
  },
] as const;

/**
 * Compact trust strip below the hero: four evenly spaced marketplace facts
 * on a white/lavender panel, matching the reference band.
 */
export function TrustStrip() {
  return (
    <ul className="grid overflow-hidden rounded-2xl border border-[#e4e2f5] bg-linear-to-r from-white via-[#f8f6ff] to-[#eef2ff] shadow-[0_18px_44px_-32px_rgba(76,29,149,0.45)] sm:grid-cols-2 lg:grid-cols-4 dark:border-border/70 dark:from-card dark:via-card dark:to-card">
      {TRUST_ITEMS.map((item, index) => {
        const Icon = item.icon;
        return (
          <li
            key={item.title}
            className={cn(
              "flex items-center gap-3 px-4 py-3.5 sm:px-5 sm:py-4 lg:gap-3.5 lg:px-6",
              index === 1 &&
                "border-t border-primary/10 sm:border-t-0 sm:border-l dark:border-border/70",
              index === 2 &&
                "border-t border-primary/10 sm:border-l-0 lg:border-t-0 lg:border-l dark:border-border/70",
              index === 3 &&
                "border-t border-primary/10 sm:border-l dark:border-border/70"
            )}
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full sm:size-11",
                item.tone
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-5 font-bold tracking-tight text-foreground sm:text-sm">
                {item.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground sm:text-xs">
                {item.description}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
