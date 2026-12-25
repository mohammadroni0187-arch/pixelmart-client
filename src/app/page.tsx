import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Download,
  FileText,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";

import { AIRecommendations } from "@/components/home/ai-recommendations";
import { CtaRocket } from "@/components/home/cta-rocket";
import { FeaturedCreators } from "@/components/home/featured-creators";
import { FeaturedProducts } from "@/components/home/featured-products";
import { FeaturedReviews } from "@/components/home/featured-reviews";
import HeroShowcase from "@/components/home/hero-showcase";
import { HeroSearch } from "@/components/home/hero-search";
import { HowPixelMartWorks } from "@/components/home/how-pixelmart-works";
import { MotionReveal } from "@/components/home/motion-reveal";
import { RecentlyAdded } from "@/components/home/recently-added";
import {
  SectionHeading,
  sectionActionClass,
} from "@/components/home/section-heading";
import { TrendingProducts } from "@/components/home/trending-products";
import { TrustStrip } from "@/components/home/trust-strip";
import ProductList from "@/components/products/product-list";

const VALUE_PROPS = [
  {
    icon: Rocket,
    title: "Easy to Sell",
    description: "List your work in minutes.",
  },
  {
    icon: BadgeCheck,
    title: "Reviewed Quality",
    description: "Every product is checked first.",
  },
  {
    icon: CircleDollarSign,
    title: "Clear USD Pricing",
    description: "Set your price in US dollars.",
  },
  {
    icon: Download,
    title: "Instant Downloads",
    description: "Files delivered after purchase.",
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

const SECTION_PADDING = "py-10 sm:py-12 lg:py-14";
const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

const EYEBROW_PILL =
  "mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-[11px] leading-none font-bold tracking-[0.09em] text-primary uppercase";

export default function Home() {
  return (
    <>
      {/* 1. Hero — deep navy/blue/purple gradient with laptop visual */}
      <section
        aria-labelledby="hero-heading"
        className="relative isolate -mt-[4.75rem] overflow-hidden border-b border-white/10 bg-[#050822] pt-[4.75rem] text-white sm:-mt-20 sm:pt-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_85%_at_82%_28%,rgba(99,102,241,0.62),transparent_62%),radial-gradient(ellipse_58%_72%_at_10%_8%,rgba(37,99,235,0.34),transparent_62%),radial-gradient(ellipse_65%_62%_at_56%_118%,rgba(124,58,237,0.55),transparent_64%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-20 [mask-image:radial-gradient(ellipse_75%_75%_at_50%_30%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[12%] right-[6%] h-[28rem] w-[36rem] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(96,165,250,0.35),rgba(129,140,248,0.16)_45%,transparent_72%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-28 h-80 w-[44rem] -rotate-6 rounded-[50%] bg-linear-to-r from-blue-600/35 via-indigo-500/20 to-transparent blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-violet-300/40 to-transparent"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-9 pb-10 sm:px-6 sm:pt-11 sm:pb-12 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-5 lg:px-8 lg:pt-10 lg:pb-12 xl:gap-8">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[11px] leading-none font-bold tracking-[0.04em] text-white/90 shadow-sm backdrop-blur sm:text-xs">
              <Sparkles aria-hidden="true" className="size-3.5 text-amber-300" />
              Your One-Stop Digital Marketplace
            </span>

            <h1
              id="hero-heading"
              className="mt-5 text-[2.4rem] leading-[1.02] font-extrabold tracking-[-0.045em] sm:text-[3.15rem] lg:text-[3rem] xl:text-[3.6rem]"
            >
              <span className="text-white">Discover.</span>{" "}
              <span className="bg-linear-to-r from-violet-300 via-fuchsia-300 to-purple-300 bg-clip-text text-transparent">
                Download.
              </span>{" "}
              <span className="bg-linear-to-r from-sky-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent">
                Grow.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-200/85 sm:text-base sm:leading-7">
              Premium digital products, templates and resources for creators,
              developers and businesses — all in one place.
            </p>

            <HeroSearch />

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="group/button inline-flex h-12 items-center justify-center gap-2 rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-blue-500 px-6 text-sm font-bold text-white shadow-[0_18px_40px_-16px_rgba(99,102,241,0.95)] transition-all duration-200 hover:-translate-y-0.5 hover:from-violet-400 hover:via-indigo-400 hover:to-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b22] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                Explore Marketplace
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
              <Link
                href="/become-a-seller"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-[#0a1030]/60 px-6 text-sm font-bold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b22] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Rocket
                  aria-hidden="true"
                  className="size-4 text-violet-300"
                />
                Become a Seller
              </Link>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <span aria-hidden="true" className="flex shrink-0 -space-x-2.5">
                <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#0b102b] bg-linear-to-br from-indigo-500 to-violet-600 text-white">
                  <ShieldCheck className="size-3.5" />
                </span>
                <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#0b102b] bg-linear-to-br from-violet-500 to-fuchsia-500 text-white">
                  <BadgeCheck className="size-3.5" />
                </span>
                <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#0b102b] bg-linear-to-br from-sky-500 to-blue-600 text-white">
                  <Download className="size-3.5" />
                </span>
              </span>
              <p className="text-xs leading-5 text-slate-200/75 sm:text-[13px]">
                Reviewed listings, approved creators &amp; instant downloads.
              </p>
            </div>
          </div>

          <div className="w-full min-w-0">
            <HeroShowcase />
          </div>
        </div>
      </section>

      {/* 2. Trust strip + AI recommendations */}
      <section
        aria-labelledby="ai-recommendations-heading"
        className="relative isolate overflow-hidden border-b border-border/60 bg-linear-to-b from-[#f1eeff] via-background to-background dark:from-accent/30 dark:via-background dark:to-background"
      >
        <div className="relative mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <MotionReveal>
            <TrustStrip />
          </MotionReveal>
          <MotionReveal delay={0.05}>
            <h2 id="ai-recommendations-heading" className="sr-only">
              AI product recommendations
            </h2>
            <AIRecommendations />
          </MotionReveal>
        </div>
      </section>

      {/* 3. Featured products — the six newest approved listings */}
      <section
        id="featured"
        aria-labelledby="featured-heading"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal className="mb-7 sm:mb-8">
            <SectionHeading
              id="featured-heading"
              eyebrow="Featured products"
              title={
                <>
                  Fresh from the{" "}
                  <span className="pm-text-gradient">marketplace</span>
                </>
              }
              description="The newest approved products from independent creators on PixelMart."
              action={
                <Link href="/products" className={sectionActionClass}>
                  Explore all
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              }
            />
          </MotionReveal>
          <FeaturedProducts />
        </div>
      </section>

      {/* 4. How PixelMart Works */}
      <HowPixelMartWorks />

      {/* 5. Trending products */}
      <section
        id="trending"
        aria-labelledby="trending-heading"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal className="mb-7 sm:mb-8">
            <SectionHeading
              id="trending-heading"
              eyebrow="Trending now"
              title={
                <>
                  What people are{" "}
                  <span className="pm-text-gradient">buying</span>
                </>
              }
              description="The most-purchased approved products on the marketplace right now, ranked by real confirmed sales."
              action={
                <Link
                  href="/products?sort=best_selling"
                  className={sectionActionClass}
                >
                  View all products
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              }
            />
          </MotionReveal>
          <TrendingProducts />
        </div>
      </section>

      {/* 6. Recently Added */}
      <section
        id="recently-added"
        aria-labelledby="recently-added-heading"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal className="mb-7 sm:mb-8">
            <SectionHeading
              id="recently-added-heading"
              eyebrow="Just landed"
              title={
                <>
                  Recently <span className="pm-text-gradient">Added</span>
                </>
              }
              description="The latest approved products published by independent creators, sorted newest first."
              action={
                <Link
                  href="/products?sort=newest"
                  className={sectionActionClass}
                >
                  View all
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              }
            />
          </MotionReveal>
          <RecentlyAdded />
        </div>
      </section>

      {/* 7. Marketplace — search + category filtering live in <ProductList /> */}
      <section
        id="products"
        aria-labelledby="products-heading"
        className="scroll-mt-20 border-b border-border/60 bg-linear-to-b from-primary/[0.045] via-background to-accent/10"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal className="mb-7 sm:mb-8">
            <SectionHeading
              id="products-heading"
              eyebrow="Marketplace"
              title={
                <>
                  Premium{" "}
                  <span className="pm-text-gradient">Digital Products</span>
                </>
              }
              description="Explore our collection of approved digital products from independent creators."
              action={
                <Link href="/products" className={sectionActionClass}>
                  View All Products
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              }
            />
          </MotionReveal>

          <ProductList />
        </div>
      </section>

      {/* 8. Why Choose PixelMart — creator-growth banner with four feature tiles */}
      <section
        id="why-pixelmart"
        aria-labelledby="why-pixelmart-heading"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal>
            <div className="pm-panel-dark px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-11">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid-lines opacity-30 [mask-image:radial-gradient(ellipse_75%_90%_at_70%_0%,black,transparent)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 right-1/4 size-72 rounded-full bg-violet-500/30 blur-[110px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-16 size-72 rounded-full bg-fuchsia-600/25 blur-[120px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -bottom-28 size-64 rounded-full border border-white/10 bg-white/[0.035]"
              />

              <div className="relative grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.55fr)] lg:items-center lg:gap-8 xl:gap-10">
                <div className="max-w-sm">
                  <p className="inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-violet-500/90 px-3 py-1.5 text-[11px] leading-none font-bold tracking-[0.07em] text-white uppercase shadow-sm backdrop-blur">
                    <Sparkles aria-hidden="true" className="size-3.5 text-amber-200" />
                    Why Choose PixelMart?
                  </p>
                  <h2
                    id="why-pixelmart-heading"
                    className="mt-4 text-[2rem] leading-[1.08] font-extrabold tracking-[-0.03em] text-white sm:text-[2.35rem] xl:text-[2.55rem]"
                  >
                    Built for Creators,
                    <br className="hidden sm:block" /> Designed for{" "}
                    <span className="bg-linear-to-r from-sky-300 via-indigo-200 to-fuchsia-300 bg-clip-text text-transparent">
                      Growth
                    </span>
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-7 text-indigo-100/75 sm:text-[15px]">
                    Join independent creators selling digital products on
                    PixelMart — reviewed listings, clear USD pricing and instant
                    downloads for every buyer.
                  </p>
                  <Link
                    href="/become-a-seller"
                    className="group/button mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-fuchsia-500 px-6 text-sm font-bold text-white shadow-[0_16px_34px_-14px_rgba(139,92,246,0.95)] transition-all duration-200 hover:-translate-y-0.5 hover:from-violet-400 hover:via-indigo-400 hover:to-fuchsia-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    Become a Seller
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                </div>

                <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                  {VALUE_PROPS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.title}
                        className="group relative flex h-full min-h-[10.5rem] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300/35 hover:bg-white/[0.09] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-indigo-300/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        />
                        <span className="flex size-12 items-center justify-center rounded-full border border-indigo-300/20 bg-linear-to-br from-indigo-400/30 via-violet-400/15 to-fuchsia-400/10 text-indigo-50 shadow-[0_0_28px_-6px_rgba(129,140,248,0.65)] ring-1 ring-white/10">
                          <Icon aria-hidden="true" className="size-5.5" />
                        </span>
                        <h3 className="mt-4 text-sm leading-5 font-bold text-white sm:text-[15px]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-5 text-indigo-100/70">
                          {item.description}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 9. Featured creators — heading left, live creator spotlight right */}
      <section
        id="creators"
        aria-labelledby="creators-heading"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <div className="grid gap-7 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.9fr)] lg:items-center lg:gap-8">
            <MotionReveal>
              <p className={EYEBROW_PILL}>
                <Sparkles aria-hidden="true" className="size-3.5" />
                Featured creators
              </p>
              <h2
                id="creators-heading"
                className="text-[1.75rem] leading-[1.12] font-extrabold tracking-[-0.03em] text-foreground sm:text-[2rem]"
              >
                Meet the people behind the{" "}
                <span className="pm-text-gradient">products</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-[15px]">
                Independent creators publishing approved digital products on
                PixelMart.
              </p>
              <Link
                href="/become-a-seller"
                className={`${sectionActionClass} mt-5`}
              >
                Become a seller
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </MotionReveal>

            <div className="min-w-0">
              <FeaturedCreators />
            </div>
          </div>
        </div>
      </section>

      {/* 10. Customer reviews — heading left, three-column review row right */}
      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="scroll-mt-20 border-b border-border/60 bg-linear-to-b from-background via-[#f3f0ff] to-background dark:via-accent/15"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <div className="grid gap-7 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.9fr)] lg:items-start lg:gap-8">
            <MotionReveal>
              <p className={EYEBROW_PILL}>
                <Sparkles aria-hidden="true" className="size-3.5" />
                What Our Users Say
              </p>
              <h2
                id="reviews-heading"
                className="text-[1.75rem] leading-[1.12] font-extrabold tracking-[-0.03em] text-foreground sm:text-[2rem]"
              >
                Trusted by{" "}
                <span className="pm-text-gradient">buyers</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-[15px]">
                Real feedback from verified purchases on PixelMart. Every review
                below comes from a buyer who paid for the product.
              </p>
            </MotionReveal>

            <div className="min-w-0">
              <FeaturedReviews />
            </div>
          </div>
        </div>
      </section>

      {/* 11. How it works */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal>
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/12 bg-linear-to-br from-white via-[#f7f5ff] to-[#eef2ff] px-5 py-8 shadow-pm-card sm:px-8 sm:py-10 lg:px-10 dark:border-border/70 dark:from-card dark:via-card dark:to-accent/25">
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

              <div className="relative">
                <SectionHeading
                  id="how-heading"
                  eyebrow="How it works"
                  title={
                    <>
                      From browse to download in{" "}
                      <span className="pm-text-gradient">three steps</span>
                    </>
                  }
                  description="A clear, simple path from finding a product to downloading your files."
                  align="center"
                />

                <ol className="relative mt-8 grid auto-rows-fr gap-4 md:grid-cols-3 lg:mt-9 lg:gap-5">
                  {STEPS.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.title} className="relative h-full">
                        {index < STEPS.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="absolute top-11 -right-4 z-10 hidden size-8 items-center justify-center rounded-full border border-primary/15 bg-card text-primary shadow-sm md:flex"
                          >
                            <ArrowRight className="size-4" />
                          </span>
                        )}
                        <div className="group flex h-full flex-col items-center rounded-2xl border border-border/70 bg-card p-5 text-center shadow-[0_18px_44px_-36px_rgba(30,27,75,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_52px_-32px_rgba(79,70,229,0.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6">
                          <div className="flex items-center gap-3">
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-pm-brand ring-1 ring-white/25">
                              <Icon aria-hidden="true" className="size-5.5" />
                            </span>
                            <span className="flex size-7 items-center justify-center rounded-full border border-primary/20 bg-primary/[0.07] text-[11px] font-bold text-primary">
                              0{index + 1}
                            </span>
                          </div>
                          <h3 className="mt-5 text-lg font-bold tracking-tight text-foreground">
                            {step.title}
                          </h3>
                          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 12. Seller CTA — light lavender creator onboarding panel */}
      <section
        id="seller"
        aria-labelledby="seller-heading"
        className="scroll-mt-20 bg-background"
      >
        <div className={`${CONTAINER} ${SECTION_PADDING}`}>
          <MotionReveal>
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-linear-to-br from-white via-[#f6f4ff] to-[#e9e6ff] p-5 text-foreground shadow-pm-card sm:p-8 lg:p-10 dark:border-border/70 dark:from-card dark:via-card dark:to-accent/30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image=linear-gradient(to_bottom_right,black,transparent_65%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-violet-500/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-sky-400/12 blur-3xl"
              />

              <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1.5 text-[11px] leading-none font-bold tracking-[0.08em] text-primary uppercase">
                    <Users aria-hidden="true" className="size-3.5" />
                    For creators
                  </span>
                  <h2
                    id="seller-heading"
                    className="mt-4 text-[1.9rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-foreground sm:text-[2.35rem]"
                  >
                    Share your work with the{" "}
                    <span className="pm-text-gradient">world.</span>
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-[15px]">
                    Upload your digital products, submit them for review and
                    reach buyers who value quality work.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      href="/become-a-seller"
                      className="group/button inline-flex h-11 items-center justify-center gap-2 rounded-full bg-linear-to-r from-violet-600 to-indigo-600 px-6 text-sm font-bold text-white shadow-pm-brand transition-all duration-200 hover:-translate-y-0.5 hover:from-violet-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      Start selling
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5 motion-reduce:transition-none"
                      />
                    </Link>
                    <span className="text-xs font-semibold text-muted-foreground">
                      Grow with PixelMart
                    </span>
                  </div>
                </div>

                <ul className="grid gap-3">
                  {SELLER_POINTS.map((point) => {
                    const Icon = point.icon;
                    return (
                      <li
                        key={point.title}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/90 p-4 shadow-[0_16px_40px_-34px_rgba(30,27,75,0.55)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_22px_48px_-32px_rgba(79,70,229,0.38)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5"
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                          <Icon aria-hidden="true" className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-foreground sm:text-[15px]">
                            {point.title}
                          </h3>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-[13px]">
                            {point.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 13. Final CTA — blue/purple gradient banner with rocket illustration */}
      <section aria-labelledby="final-cta-heading" className="bg-background">
        <div className={`${CONTAINER} pb-14 sm:pb-16 lg:pb-20`}>
          <MotionReveal>
            <div className="pm-panel-cta px-5 py-7 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_36%_80%_at_10%_55%,rgba(125,211,252,0.38),transparent_70%),radial-gradient(ellipse_35%_80%_at_88%_25%,rgba(232,121,249,0.32),transparent_72%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid-lines opacity-20 [mask-image:radial-gradient(ellipse_70%_100%_at_75%_50%,black,transparent)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-[38%] size-64 rounded-full bg-cyan-300/20 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -bottom-24 size-60 rounded-full bg-fuchsia-400/25 blur-[80px]"
              />

              <div className="relative flex flex-col items-center gap-5 text-center lg:flex-row lg:items-center lg:gap-6 lg:text-left xl:gap-8">
                <div
                  aria-hidden="true"
                  className="w-36 shrink-0 sm:w-44 lg:-ml-3 lg:w-40 xl:w-48"
                >
                  <CtaRocket className="h-auto w-full drop-shadow-[0_18px_24px_rgba(30,27,75,0.35)]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    id="final-cta-heading"
                    className="text-[1.85rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-white sm:text-[2.3rem] lg:text-[2.15rem] xl:text-[2.45rem]"
                  >
                    Ready to Start Your Journey?
                  </h2>
                  <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-indigo-50/85 sm:text-[15px] lg:mx-0">
                    Join PixelMart today and explore digital products from
                    independent creators.
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center lg:shrink-0 lg:flex-col xl:flex-row">
                  <Link
                    href="/signup"
                    className="group/button inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-indigo-950 shadow-[0_16px_35px_-12px_rgba(15,23,42,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-900 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    Get Started Free
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-900 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
