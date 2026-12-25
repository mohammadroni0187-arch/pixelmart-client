import Link from "next/link";
import { ArrowRight, CreditCard, Download, Search, Send } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { sectionActionClass } from "@/components/home/section-heading";

const BUYER_STEPS = [
  {
    number: "1",
    title: "Find Products",
    description:
      "Search by keyword or browse categories to discover approved digital products.",
    icon: Search,
  },
  {
    number: "2",
    title: "Purchase Securely",
    description:
      "Pick your items, review your cart and continue to secure checkout.",
    icon: CreditCard,
  },
  {
    number: "3",
    title: "Download Instantly",
    description:
      "Get your files right away after purchase — no shipping, no waiting.",
    icon: Download,
  },
] as const;

/**
 * Home page buyer-journey section: three simple steps from finding a product
 * to downloading it. Purely explanatory — every claim matches the live
 * cart, checkout and digital download flows.
 */
export function HowPixelMartWorks() {
  return (
    <section
      id="how-pixelmart-works"
      aria-labelledby="how-pixelmart-works-heading"
      className="scroll-mt-20 border-b border-border/60 bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <MotionReveal>
          <div className="relative isolate overflow-hidden rounded-3xl border border-primary/12 bg-linear-to-r from-primary/[0.08] via-accent/45 to-primary/[0.06] px-5 py-8 shadow-pm-card sm:px-8 sm:py-10 lg:px-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.14)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom_right,black,transparent_70%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-violet-500/12 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-indigo-500/10 blur-3xl"
            />
            <Send
              aria-hidden="true"
              className="pointer-events-none absolute top-8 right-8 hidden size-10 -rotate-12 text-primary/20 lg:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-1/4 hidden h-px w-28 -translate-y-1/2 border-t border-dashed border-primary/25 lg:block"
            />

            <div className="relative grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,2.28fr)] lg:items-center lg:gap-10">
              <div className="max-w-md lg:border-r lg:border-primary/10 lg:pr-8">
                <p className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] text-primary uppercase sm:text-xs">
                  <span
                    aria-hidden="true"
                    className="h-4 w-1 shrink-0 rounded-full pm-gradient-brand"
                  />
                  Getting started
                </p>
                <h2
                  id="how-pixelmart-works-heading"
                  className="mt-2.5 text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  How PixelMart Works
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Get started in just 3 easy steps — from finding the right
                  digital product to downloading it instantly.
                </p>
                <Link href="/products" className={`${sectionActionClass} mt-5`}>
                  Start exploring
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>

              <ol className="grid gap-6 md:grid-cols-3 md:gap-4">
                {BUYER_STEPS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li
                      key={step.title}
                      className="relative flex flex-col items-center text-center md:items-start md:text-left"
                    >
                      {index < BUYER_STEPS.length - 1 && (
                        <ArrowRight
                          aria-hidden="true"
                          className="absolute top-6 -right-4 hidden size-4 text-primary/40 md:block"
                        />
                      )}
                      <div className="flex items-center gap-3">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-pm-brand ring-1 ring-white/25">
                          <Icon aria-hidden="true" className="size-5" />
                        </span>
                        <span className="flex size-6 items-center justify-center rounded-full border border-primary/20 bg-card text-[11px] font-bold text-primary shadow-sm">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 max-w-60 text-sm leading-6 text-muted-foreground">
                        {step.description}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
