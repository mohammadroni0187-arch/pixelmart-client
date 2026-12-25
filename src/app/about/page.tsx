
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About | PixelMart",
  description:
    "Discover the story, values and vision behind PixelMart, a digital product marketplace connecting creators and buyers.",
};

const PRINCIPLES = [
  {
    icon: BadgeCheck,
    title: "Quality Comes First",
    description:
      "Every product is reviewed before it goes live. We focus on useful, quality digital products that customers can trust.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Transactions",
    description:
      "Payments are verified securely on the server, helping protect both buyers and creators throughout every transaction.",
  },
  {
    icon: Wallet,
    title: "Fair for Creators",
    description:
      "Creators receive 90% of every sale, while PixelMart retains a 10% commission to support the marketplace.",
  },
  {
    icon: HeartHandshake,
    title: "Genuine Reviews",
    description:
      "Only customers who have purchased a product can review it, keeping feedback authentic and useful.",
  },
];

const BUYER_BENEFITS = [
  "Discover quality digital products",
  "Secure and convenient checkout",
  "Access purchased downloads",
  "Write reviews after purchase",
];

const SELLER_BENEFITS = [
  "Apply for your own seller store",
  "Upload and manage digital products",
  "Submit products for review",
  "Earn 90% from every verified sale",
];

export default function AboutPage() {
  return (
    <div className="overflow-hidden bg-white">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_12%_35%,rgba(224,184,255,0.52),transparent_42%),radial-gradient(ellipse_at_90%_10%,rgba(231,199,255,0.55),transparent_40%),linear-gradient(115deg,#FBF3FF_0%,#FFFFFF_55%,#FAF1FF_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-24 size-80 rounded-full bg-[#D9A5FF]/25 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-0 size-96 rounded-full bg-[#C66BFF]/15 blur-[120px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-10 lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C8F5] bg-white/80 px-4 py-2 text-xs font-semibold text-[#8124B9] shadow-sm backdrop-blur">
              <Sparkles className="size-3.5" />
              Get to know PixelMart
            </div>

            <h1 className="mt-7 text-[clamp(3rem,6vw,5.2rem)] leading-[1.02] font-extrabold tracking-[-0.06em] text-[#171321]">
              A place where
              <br />
              creativity meets{" "}
              <span className="bg-linear-to-r from-[#B52CE7] via-[#9224D3] to-[#7116B8] bg-clip-text text-transparent">
                opportunity.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#62586D] sm:text-lg">
              PixelMart connects independent digital creators with people
              looking for quality digital products. We make it easier to
              discover, purchase and sell digital work in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/products"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#A51DDB] to-[#7917C5] px-7 text-sm font-bold text-white shadow-[0_9px_25px_rgba(145,28,205,0.25)] transition-all hover:-translate-y-1 hover:shadow-[0_13px_30px_rgba(145,28,205,0.35)]"
              >
                Explore Marketplace
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="/become-a-seller"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-[#DCC3ED] bg-white/80 px-7 text-sm font-bold text-[#7623A7] transition-all hover:border-[#A64BD0] hover:bg-white"
              >
                Become a Seller
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#71677C]">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="size-4 text-[#9224C9]" />
                Creator-focused
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="size-4 text-[#9224C9]" />
                Secure purchases
              </span>
            </div>
          </div>

          
          
            {/* Hero visual */}
            <div className="relative mx-auto flex w-full max-w-[510px] flex-col items-center gap-4 py-4">
              {/* Decorative dots */}
              <div
                aria-hidden="true"
                className="absolute left-3 top-24 grid grid-cols-4 gap-3 opacity-70"
              >
                {Array.from({ length: 16 }).map((_, index) => (
                  <span key={index} className="size-1 rounded-full bg-[#9224C9]" />
                ))}
              </div>

              {/* Marketplace information */}
              <div className="relative z-10 flex w-full justify-end pr-2 sm:pr-5">
                <div className="w-[200px] rounded-2xl border border-[#EEE1F7] bg-white p-4 shadow-lg dark:border-white/10 dark:bg-[#21182F]">
                  <div className="flex items-center gap-2">
                    <PackageCheck className="size-5 text-[#A52BD5]" />
                    <span className="text-xs font-semibold text-[#8124B9] dark:text-purple-300">
                      Marketplace
                    </span>
                  </div>
                  <p className="mt-2 text-lg font-bold text-[#21182A] dark:text-white">
                    Discover more
                  </p>
                  <p className="mt-1 text-xs text-[#777080] dark:text-gray-400">
                    Digital products in one place
                  </p>
                </div>
              </div>

              {/* Image without text overlay */}
              <div className="relative aspect-[0.95] w-[78%] overflow-hidden rounded-[26px] bg-[#C27BEA] shadow-xl sm:w-[72%]">
                <Image
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=90"
                  alt="Creative team collaborating on digital work"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 78vw, 380px"
                  className="object-cover object-center"
                />
              </div>

              {/* Community information */}
              <div className="relative z-10 flex w-full justify-start pl-2 sm:pl-5">
                <div className="flex w-[205px] items-center gap-3 rounded-2xl border border-[#EEE1F7] bg-white p-4 shadow-lg dark:border-white/10 dark:bg-[#21182F]">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F2E3FC] text-[#9228C8] dark:bg-purple-500/15 dark:text-purple-300">
                    <Users className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#8124B9] dark:text-purple-300">
                      Our Community
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#21182A] dark:text-white">
                      Buyers & Creators
                    </p>
                    <p className="text-[11px] text-[#777080] dark:text-gray-400">
                      Growing together
                    </p>
                  </div>
                </div>
              </div>
            </div>

        </div>
      </section>

      {/* Mission */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#9224C9] uppercase">
              Our Mission
            </p>

            <h2 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-[#171321] sm:text-4xl">
              Helping great digital work find its{" "}
              <span className="bg-linear-to-r from-[#A51DDB] to-[#7116B8] bg-clip-text text-transparent">
                audience.
              </span>
            </h2>
          </div>

          <div className="rounded-[26px] border border-[#F0E3F8] bg-[linear-gradient(135deg,#FCF7FF,#FFFFFF)] p-7 shadow-[0_8px_35px_rgba(90,40,120,0.045)] sm:p-9">
            <p className="text-base leading-8 text-[#62586D]">
              We believe digital creators deserve a simple way to share and
              earn from their work. At the same time, buyers deserve a place
              where they can discover useful products and purchase them with
              confidence.
            </p>
            <p className="mt-4 text-base leading-8 text-[#62586D]">
              PixelMart brings these two sides together through product
              discovery, seller tools, secure payments and a review process
              designed to build trust.
            </p>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="bg-[#FCF9FF] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#9224C9] uppercase">
              <span className="h-px w-8 bg-[#D8A6F0]" />
              What We Stand For
              <span className="h-px w-8 bg-[#D8A6F0]" />
            </div>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#171321] sm:text-4xl">
              The principles behind{" "}
              <span className="bg-linear-to-r from-[#A51DDB] to-[#7116B8] bg-clip-text text-transparent">
                PixelMart
              </span>
            </h2>

            <p className="mt-3 text-[#71677C]">
              The values that guide how we build our marketplace.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {PRINCIPLES.map((principle) => {
              const Icon = principle.icon;

              return (
                <article
                  key={principle.title}
                  className="group rounded-2xl border border-[#EEE1F7] bg-white p-6 shadow-[0_5px_25px_rgba(56,24,77,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#DDB8F1] hover:shadow-[0_14px_35px_rgba(110,35,150,0.09)]"
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F3E5FC] text-[#9224C9] transition-colors group-hover:bg-[#9224C9] group-hover:text-white">
                    <Icon className="size-6" />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#21182A]">
                    {principle.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#777080]">
                    {principle.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Buyer and Creator journey */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#9224C9] uppercase">
              How PixelMart Works
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#171321] sm:text-4xl">
              Two journeys.{" "}
              <span className="bg-linear-to-r from-[#A51DDB] to-[#7116B8] bg-clip-text text-transparent">
                One marketplace.
              </span>
            </h2>
            <p className="mt-3 text-[#71677C]">
              A simple experience for everyone who creates and discovers
              digital products.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Buyers */}
            <div className="rounded-[26px] border border-[#EDE0F7] bg-[linear-gradient(145deg,#FCF7FF,#FFFFFF)] p-7 sm:p-9">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F0DFFC] text-[#9224C9]">
                <Users className="size-6" />
              </div>

              <p className="mt-6 text-xs font-bold tracking-[0.18em] text-[#9224C9] uppercase">
                For Buyers
              </p>

              <h3 className="mt-2 text-2xl font-extrabold text-[#21182A] sm:text-3xl">
                Browse, buy, download.
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#71677C]">
                Find digital products, purchase securely and access your
                private downloads from your account after payment confirmation.
              </p>

              <div className="mt-6 space-y-3">
                {BUYER_BENEFITS.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 shrink-0 text-[#9224C9]" />
                    <span className="text-sm font-medium text-[#40364B]">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href="/products"
                className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-[#9224C9] px-6 text-sm font-bold text-white transition-all hover:bg-[#7716AE]"
              >
                Explore Products
                <ArrowRight className="size-4" />
              </Link>
            </div>

            {/* Creators */}
            <div className="rounded-[26px] border border-[#EDE0F7] bg-[linear-gradient(145deg,#F8F1FF,#FFFFFF)] p-7 sm:p-9">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F0DFFC] text-[#9224C9]">
                <Zap className="size-6" />
              </div>

              <p className="mt-6 text-xs font-bold tracking-[0.18em] text-[#9224C9] uppercase">
                For Creators
              </p>

              <h3 className="mt-2 text-2xl font-extrabold text-[#21182A] sm:text-3xl">
                Create, upload, earn.
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#71677C]">
                Apply for a seller store, upload your digital products and
                submit them for review. Approved products can reach buyers
                through the marketplace.
              </p>

              <div className="mt-6 space-y-3">
                {SELLER_BENEFITS.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 shrink-0 text-[#9224C9]" />
                    <span className="text-sm font-medium text-[#40364B]">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href="/become-a-seller"
                className="mt-8 inline-flex h-11 items-center gap-2 rounded-full border border-[#D9B9EA] bg-white px-6 text-sm font-bold text-[#8124B9] transition-all hover:border-[#9224C9] hover:bg-[#FBF5FF]"
              >
                Become a Seller
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="bg-[#FCF9FF] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 rounded-[28px] border border-[#EDE0F7] bg-white p-7 shadow-[0_8px_35px_rgba(90,40,120,0.045)] sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F3E5FC] text-[#9224C9]">
                <LockKeyhole className="size-6" />
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#21182A]">
                Built around trust.
              </h2>

              <p className="mt-3 leading-7 text-[#71677C]">
                We want buyers and creators to feel confident at every step of
                their marketplace journey.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#FBF6FF] p-5">
                <CreditCard className="size-6 text-[#9224C9]" />
                <h3 className="mt-3 font-bold text-[#21182A]">
                  Payment Verification
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#777080]">
                  Orders are marked paid only after server-side payment
                  confirmation.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FBF6FF] p-5">
                <BadgeCheck className="size-6 text-[#9224C9]" />
                <h3 className="mt-3 font-bold text-[#21182A]">
                  Product Review
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#777080]">
                  Products are reviewed before being published in the
                  marketplace.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-linear-to-br from-[#7D18BD] via-[#9424D1] to-[#B33DE5] px-6 py-16 text-center text-white shadow-[0_20px_60px_rgba(125,24,189,0.2)] sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-32 size-80 rounded-full bg-white/10 blur-[80px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -right-20 size-96 rounded-full bg-[#E7B7FF]/20 blur-[90px]"
          />

          <div className="relative">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
              <Sparkles className="size-7" />
            </div>

            <h2 className="mx-auto mt-6 max-w-2xl text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
              Be part of something creative.
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-white/80">
              Whether you are looking for your next digital resource or ready
              to share your own work, there is a place for you at PixelMart.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/products"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-[#8124B9] transition-all hover:-translate-y-0.5 hover:bg-[#F8EDFF]"
              >
                Explore Marketplace
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 text-sm font-bold text-white transition-all hover:bg-white/20"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
