import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Download,
  FileText,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FeaturedReviews } from "@/components/home/featured-reviews";
import { AIRecommendations } from "@/components/home/ai-recommendations";
import { FeaturedCreators } from "@/components/home/featured-creators";
import { FeaturedProducts } from "@/components/home/featured-products";
import HeroShowcase from "@/components/home/hero-showcase";
import { HeroSearch } from "@/components/home/hero-search";
import { MotionReveal } from "@/components/home/motion-reveal";
import { TrendingProducts } from "@/components/home/trending-products";
import ProductList from "@/components/products/product-list";

const VALUE_PROPS = [
  {
    icon: BadgeCheck,
    title: "Hand-approved listings",
    description:
      "Every product is reviewed by our team before it appears in the marketplace.",
  },
  {
    icon: Layers,
    title: "Independent creators",
    description:
      "Discover original work from designers, developers and digital artists.",
  },
  {
    icon: ShieldCheck,
    title: "Clear USD pricing",
    description:
      "Straightforward prices on every product, always listed in US dollars.",
  },
] as const;

const STEPS = [
  {
    icon: Search,
    title: "Discover products",
    description:
      "Search by keyword, browse by category and find work from independent creators.",
  },
  {
    icon: Star,
    title: "Compare with confidence",
    description:
      "Clear USD pricing, ratings and sales figures on every listing, at a glance.",
  },
  {
    icon: Download,
    title: "Download instantly",
    description:
      "Every product is a digital download — no shipping, no waiting.",
  },
] as const;

const SELLER_POINTS = [
  {
    icon: BadgeCheck,
    title: "Approval-first quality",
    description: "Every submission is reviewed before it goes live.",
  },
  {
    icon: CircleDollarSign,
    title: "Price in USD",
    description: "You set the price — in dollars, on your terms.",
  },
  {
    icon: FileText,
    title: "One simple submission",
    description: "Add your details, upload your file and send it for review.",
  },
] as const;

const SectionEyebrow = ({ children }: { children: ReactNode }) => (
  <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
    {children}
  </p>
);

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-indigo-950/20 bg-[linear-gradient(135deg,#080d20_0%,#111840_54%,#241044_100%)] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-70 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/4 size-[30rem] rounded-full bg-violet-600/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 size-[26rem] rounded-full bg-fuchsia-600/15 blur-[110px]"
        />

        <div className="relative mx-auto grid max-w-[1728px] items-center gap-20 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:py-24">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/70 backdrop-blur">
              <Sparkles aria-hidden="true" className="size-3.5 text-amber-300" />
              Digital Product Marketplace
            </span>

            <h1 className="mt-6 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Quality digital products,{" "}
              <span className="text-gradient-glow">ready to download.</span>
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/60">
              PixelMart connects independent creators with buyers looking for
              templates, tools, graphics and more — all in one marketplace.
            </p>

            <HeroSearch />

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className:
                    "h-12 gap-2 bg-indigo-300 px-7 text-indigo-950 shadow-lg shadow-indigo-950/25 transition-all hover:-translate-y-0.5 hover:bg-indigo-200",
                })}
              >
                Explore products
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/become-a-seller"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-12 border-white/25 bg-white/5 px-7 text-white hover:bg-white/10 hover:text-white",
                })}
              >
                Become a seller
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-7 text-sm text-white/60">
              <li className="flex items-center gap-2">
                <ShieldCheck aria-hidden="true" className="size-4 text-emerald-300" />
                Reviewed listings
              </li>
              <li className="flex items-center gap-2">
                <Download aria-hidden="true" className="size-4 text-emerald-300" />
                Digital downloads
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck aria-hidden="true" className="size-4 text-emerald-300" />
                Approved sellers
              </li>
            </ul>
          </div>

          <div className="min-w-0 lg:flex lg:justify-end">
            <HeroShowcase />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="ai-recommendations-heading"
        className="relative isolate overflow-hidden border-b border-border/70 bg-linear-to-b from-indigo-500/10 via-accent/10 to-background"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-[10%] size-[28rem] rounded-full bg-indigo-500/10 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-[-12rem] size-[30rem] rounded-full bg-violet-500/10 blur-[130px]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <MotionReveal>
            <h2 id="ai-recommendations-heading" className="sr-only">AI product recommendations</h2>
            <AIRecommendations />
          </MotionReveal>
        </div>
      </section>

      {/* Value props */}
      <section aria-label="Why PixelMart" className="border-b border-border/70 bg-linear-to-b from-background via-accent/10 to-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <SectionEyebrow>Why PixelMart</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              A marketplace built on quality
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {VALUE_PROPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/80 bg-linear-to-br from-card to-indigo-500/10 p-6 shadow-lg shadow-indigo-950/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-950/10"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="featured"
        aria-labelledby="featured-heading"
        className="border-b border-border/70 bg-background"
      >
        <div className="mx-auto max-w-[1728px] px-4 py-16 sm:px-6 lg:px-8">
          <MotionReveal className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionEyebrow>Featured products</SectionEyebrow>
              <h2 id="featured-heading" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Fresh from the marketplace
              </h2>
              <p className="mt-2.5 text-muted-foreground">
                The six newest approved products from independent creators.
              </p>
            </div>
            <Link href="/products" className={buttonVariants({ variant: "outline", size: "lg", className: "gap-2" })}>
              Explore all
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </MotionReveal>
          <FeaturedProducts />
        </div>
      </section>

      {/* Products — search + category filtering live in <ProductList /> */}
      <section
        id="products"
        aria-labelledby="products-heading"
        className="scroll-mt-16 bg-linear-to-b from-primary/10 via-accent/10 to-background"
      >
        <div className="mx-auto max-w-[1728px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionEyebrow>Marketplace</SectionEyebrow>
              <h2
                id="products-heading"
                className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
              >
                Explore products
              </h2>
              <p className="mt-2.5 text-muted-foreground">
                Browse approved products from independent creators. Search by name
                or filter by category.
              </p>
            </div>
            <Link
              href="/products"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "gap-2",
              })}
            >
              View all products
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <ProductList />
        </div>
      </section>

      <section
        id="creators"
        aria-labelledby="creators-heading"
        className="border-b border-border/70 bg-background"
      >
        <div className="mx-auto max-w-7xl ml-20 px-4 py-16 sm:px-6 lg:px-8">
          <MotionReveal className="mb-9 max-w-2xl">
            <SectionEyebrow>Featured creators</SectionEyebrow>
            <h2 id="creators-heading" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Meet the people behind the products
            </h2>
            <p className="mt-2.5 text-muted-foreground">
              Creators are ranked by their published products in the marketplace.
            </p>
          </MotionReveal>
          <FeaturedCreators />
        </div>
      </section>

      {/* Trending — best-selling approved products, fetched live */}
      <section
        id="trending"
        aria-labelledby="trending-heading"
        className="border-b border-border/70 bg-linear-to-b from-background to-accent/10"
      >
        <div className="mx-auto max-w-[1728px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionEyebrow>Trending now</SectionEyebrow>
              <h2
                id="trending-heading"
                className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
              >
                What people are buying
              </h2>
              <p className="mt-2.5 text-muted-foreground">
                The most-purchased approved products on the marketplace right
                now, ranked by real confirmed sales.
              </p>
            </div>
            <Link
              href="/products?sort=best_selling"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "gap-2",
              })}
            >
              View all products
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <TrendingProducts />
        </div>
      </section>

      {/* Customer reviews — public featured reviews, no invented testimonials */}
      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="border-b border-border/70 bg-linear-to-b from-primary/10 to-accent/10"
      >
        <div className="mx-auto max-w-[1728px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-9 max-w-2xl">
            <SectionEyebrow>Customer reviews</SectionEyebrow>
            <h2
              id="reviews-heading"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              What buyers are saying
            </h2>
            <p className="mt-2.5 text-muted-foreground">
              Every review below comes from a verified purchase — only buyers
              who actually paid for a product can leave one.
            </p>
          </div>

          <FeaturedReviews />
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-heading"
        className="border-y border-border/70 bg-background"
      >
        <div className="mx-auto max-w-[1728px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <SectionEyebrow>How it works</SectionEyebrow>
            <h2
              id="how-heading"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              From browse to download in three steps
            </h2>
          </div>

          <ol className="mt-12 grid gap-6 sm:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="relative">
                  <div className="h-full rounded-2xl border bg-card p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-sm font-semibold text-white">
                        {index + 1}
                      </span>
                      <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                        <Icon aria-hidden="true" className="size-4.5" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Seller CTA */}
      <section
        id="seller"
        aria-labelledby="seller-heading"
        className="relative isolate scroll-mt-16 overflow-hidden bg-[linear-gradient(135deg,#080d20_0%,#111840_54%,#241044_100%)] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-60 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_50%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-1/2 size-[26rem] -translate-y-1/2 rounded-full bg-violet-600/20 blur-[120px]"
        />

        <div className="relative mx-auto grid max-w-[1728px] gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <Badge variant="secondary" className="mb-5 bg-white/10 text-white">
              <Users aria-hidden="true" />
              For creators
            </Badge>
            <h2
              id="seller-heading"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Share your work with the world.
            </h2>
            <p className="mt-3 max-w-xl text-lg text-white/60">
              Upload your digital products, submit them for review and reach
              buyers who value quality work.
            </p>
            <div className="mt-8">
              <Link
                href="/become-a-seller"
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className:
                    "h-12 gap-2 bg-indigo-300 px-7 text-indigo-950 hover:bg-indigo-200",
                })}
              >
                Start selling
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          <ul className="grid gap-4 self-center">
            {SELLER_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.title}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{point.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-white/60">
                      {point.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1728px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#091127] via-indigo-950 to-violet-950 px-6 py-14 text-center text-white sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid-lines opacity-60 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_0%,black,transparent)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-fuchsia-600/25 blur-[100px]"
            />

            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to explore PixelMart?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-white/60">
                Create a free account to start browsing, or sign in if you
                already have one.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/signup"
                  className={buttonVariants({
                    variant: "default",
                    size: "lg",
                    className:
                      "h-12 gap-2 bg-indigo-300 px-7 text-indigo-950 hover:bg-indigo-200",
                  })}
                >
                  Create free account
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "h-12 border-white/25 bg-white/5 px-7 text-white hover:bg-white/10 hover:text-white",
                  })}
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
