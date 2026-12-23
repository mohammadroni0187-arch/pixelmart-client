import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  FileCheck2,
  Headphones,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { SellerApplicationPanel } from "@/components/seller/seller-application-panel";

export const metadata: Metadata = {
  title: "Become a Seller | PixelMart",
  description:
    "Apply to sell your digital products on PixelMart. Free to apply, human-reviewed, and creators keep 90% of every sale.",
};

const BENEFITS = [
  {
    icon: CircleDollarSign,
    title: "Keep 90% of every sale",
    description:
      "PixelMart takes a flat 10% commission. There are no listing fees, no monthly costs and no hidden deductions.",
  },
  {
    icon: ShieldCheck,
    title: "Protected, verified payments",
    description:
      "Payments are confirmed server-side by Stripe or SSLCommerz before a sale counts — no chargeback surprises in your numbers.",
  },
  {
    icon: Upload,
    title: "Private, signed downloads",
    description:
      "Your files are stored privately on Cloudinary and only released through short-lived signed links to the buyer who paid.",
  },
  {
    icon: Headphones,
    title: "Real feedback on rejections",
    description:
      "Every rejection includes a reason, and editing a product sends it straight back into the review queue.",
  },
] as const;

const PROCESS = [
  {
    icon: FileCheck2,
    title: "Submit your application",
    description:
      "Tell us your store name and what you plan to sell. A human reviews every application.",
  },
  {
    icon: BadgeCheck,
    title: "List your products",
    description:
      "Upload the file, add previews, a description, tags and a price in USD, then send it for review.",
  },
  {
    icon: Sparkles,
    title: "Start earning",
    description:
      "Once approved, your product appears in the marketplace and every verified sale pays out to you.",
  },
] as const;

export default function BecomeASellerPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b bg-linear-to-br from-[#091127] via-indigo-950 to-violet-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-70 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/3 size-[28rem] rounded-full bg-violet-600/20 blur-[120px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/70 backdrop-blur">
              <Sparkles aria-hidden="true" className="size-3.5 text-amber-300" />
              For creators
            </span>

            <h1 className="mt-6 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
              Sell your digital products,{" "}
              <span className="text-gradient-glow">keep 90% of every sale.</span>
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/60">
              PixelMart is a curated marketplace for templates, source code,
              graphics, illustrations and documents. Apply once, upload your
              work and reach buyers who value quality.
            </p>

            <ul className="mt-9 grid gap-3 sm:grid-cols-2">
              {BENEFITS.slice(0, 2).map((benefit) => (
                <li
                  key={benefit.title}
                  className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
                >
                  <benefit.icon
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-emerald-300"
                  />
                  <div>
                    <p className="text-sm font-semibold">{benefit.title}</p>
                    <p className="mt-1 text-sm leading-6 text-white/60">
                      {benefit.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Application form sits above the fold — it is the point of the page. */}
          <div id="apply" className="scroll-mt-24 lg:pt-4">
            <SellerApplicationPanel />
          </div>
        </div>
      </section>

      <section aria-label="How selling works" className="border-b bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              From application to first sale
            </h2>
          </div>

          <ol className="mt-12 grid gap-6 sm:grid-cols-3">
            {PROCESS.map((step, index) => (
              <li key={step.title}>
                <div className="h-full rounded-2xl border bg-card p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-950 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                      <step.icon aria-hidden="true" className="size-4.5" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Seller benefits" className="border-b bg-muted/25">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Why sell here
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Built to protect your work
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {BENEFITS.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border bg-card p-6 transition-shadow duration-200 hover:shadow-md"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
                  <benefit.icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{benefit.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 rounded-3xl border bg-card px-6 py-12 text-center sm:px-12">
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Already selling somewhere else?
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Bring your catalogue over. Applications are free, reviewed by a
              person and usually decided within two business days.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="#apply"
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "h-12 gap-2 px-7",
                })}
              >
                Start your application
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              <Link
                href="/contact"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-12 px-7",
                })}
              >
                Talk to us first
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
