import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About | PixelMart",
  description:
    "PixelMart is a digital product marketplace connecting independent creators with buyers who value quality work.",
};

const PRINCIPLES = [
  {
    icon: BadgeCheck,
    title: "Quality before volume",
    description:
      "Every listing is reviewed by a human before it goes live. If a product doesn't meet the bar, it doesn't appear in the marketplace.",
  },
  {
    icon: ShieldCheck,
    title: "Payments you can trust",
    description:
      "Orders are only marked as paid after the payment gateway confirms them server-side. Creators are never paid for a failed or reversed transaction.",
  },
  {
    icon: Users,
    title: "Fair to creators",
    description:
      "Creators keep 90% of every sale. PixelMart takes a 10% commission to cover hosting, payment fees and review work.",
  },
  {
    icon: HeartHandshake,
    title: "Real reviews only",
    description:
      "Only buyers who actually purchased a product can review it — so ratings reflect genuine experience, not marketing.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b bg-linear-to-br from-[#091127] via-indigo-950 to-violet-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-70 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-1/4 size-[26rem] rounded-full bg-violet-600/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/70 backdrop-blur">
            <Sparkles aria-hidden="true" className="size-3.5 text-amber-300" />
            About PixelMart
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
            A marketplace built by people who care about{" "}
            <span className="text-gradient-glow">the work being sold.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/60">
            PixelMart is a digital product marketplace where independent
            creators sell templates, source code, graphics, illustrations and
            documents to buyers around the world — with every listing reviewed
            before it appears.
          </p>
        </div>
      </section>

      <section aria-label="Our principles" className="border-b bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              What we stand for
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              The principles behind PixelMart
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {PRINCIPLES.map((principle) => {
              const Icon = principle.icon;
              return (
                <div
                  key={principle.title}
                  className="rounded-2xl border bg-card p-6 transition-shadow duration-200 hover:shadow-md"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{principle.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {principle.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="How the marketplace works" className="border-b bg-muted/25">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              For buyers
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Browse, buy, download instantly
            </h2>
            <p className="mt-3 text-muted-foreground">
              Create a free account, add products to your cart and pay with
              Stripe or SSLCommerz. Once the gateway confirms the payment, the
              private download unlocks in your account — no shipping, no
              waiting, no middleman holding your files.
            </p>
            <div className="mt-6">
              <Link
                href="/products"
                className={buttonVariants({ variant: "default", size: "lg", className: "gap-2" })}
              >
                Explore products
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              For creators
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Apply, upload, get paid
            </h2>
            <p className="mt-3 text-muted-foreground">
              Apply to become a seller, upload your product with a preview and a
              description, and send it for review. Once approved it appears in
              the marketplace and every verified sale pays out 90% to you.
            </p>
            <div className="mt-6">
              <Link
                href="/become-a-seller"
                className={buttonVariants({ variant: "outline", size: "lg", className: "gap-2" })}
              >
                Become a seller
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#091127] via-indigo-950 to-violet-950 px-6 py-14 text-center text-white sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid-lines opacity-60 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_0%,black,transparent)]"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Have a question we didn&apos;t answer?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-white/60">
                Our team reads every message. Send us a note and we&apos;ll get
                back to you.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/contact"
                  className={buttonVariants({
                    variant: "default",
                    size: "lg",
                    className: "h-12 gap-2 bg-indigo-300 px-7 text-indigo-950 hover:bg-indigo-200",
                  })}
                >
                  Contact us
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
