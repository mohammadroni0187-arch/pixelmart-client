
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CloudUpload,
  CreditCard,
  Headphones,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

import { SellerApplicationPanel } from "@/components/seller/seller-application-panel";

export const metadata: Metadata = {
  title: "Become a Seller | PixelMart",
  description:
    "Start selling your digital products on PixelMart and grow your online business.",
};

const FEATURES = [
  {
    icon: CloudUpload,
    title: "Easy Product Upload",
    description:
      "Upload your digital products with previews, descriptions, tags and pricing in just a few steps.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description:
      "A reliable checkout experience helps your customers purchase with confidence.",
  },
  {
    icon: ShieldCheck,
    title: "Protected Downloads",
    description:
      "Your digital files stay private and are delivered securely to customers after purchase.",
  },
  {
    icon: Headphones,
    title: "Seller Support",
    description:
      "Get help when you need it and manage your products through your seller dashboard.",
  },
];

function SectionHeading({
  first,
  second,
  subtitle,
}: {
  first: string;
  second: string;
  subtitle: string;
}) {
  return (
    <div className="mb-10">
      <h2 className="text-3xl font-bold tracking-tight text-[#171321] sm:text-4xl">
        {first}{" "}
        <span className="bg-linear-to-r from-[#9D20D9] to-[#6817B9] bg-clip-text text-transparent">
          {second}
        </span>
      </h2>
      <p className="mt-2 text-base text-[#716B7B]">{subtitle}</p>
    </div>
  );
}

export default function BecomeASellerPage() {
  return (
    <div className="relative overflow-hidden bg-white">
      {/* Hero background */}
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_15%_35%,rgba(226,190,255,0.55),transparent_42%),radial-gradient(ellipse_at_85%_15%,rgba(239,207,255,0.55),transparent_38%),linear-gradient(115deg,#FAF1FF_0%,#FFFFFF_52%,#F9F0FF_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-20 size-72 rounded-full bg-[#D9A5FF]/25 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 size-96 rounded-full bg-[#C66BFF]/15 blur-[110px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:px-10 lg:pb-28 lg:pt-20">
          {/* Left content */}
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4B3D55]/20 bg-[#292333]/90 px-4 py-2 text-xs font-medium text-white shadow-sm">
              <Sparkles className="size-3.5 text-[#E7B7FF]" />
              1000+ Digital Products
              <Sparkles className="size-3.5 text-[#E7B7FF]" />
            </div>

            <h1 className="mt-7 text-[clamp(3.25rem,6.5vw,5.5rem)] leading-[0.98] font-extrabold tracking-[-0.065em] text-[#171321]">
              Sell{" "}
              <span className="bg-linear-to-r from-[#B52CE7] via-[#9224D3] to-[#7116B8] bg-clip-text text-transparent">
                It
              </span>
              <TrendingUp
                aria-hidden="true"
                className="ml-3 inline-block size-10 -rotate-12 text-[#171321] sm:size-14"
                strokeWidth={2.5}
              />
              <br />
              It&apos;s{" "}
              <span className="bg-linear-to-r from-[#B52CE7] via-[#9224D3] to-[#7116B8] bg-clip-text text-transparent">
                Easy-Peasy
              </span>
              !
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#51495B] sm:text-lg">
              Sell any digital product you can imagine easier than ever before.
              Share your creativity with the world and grow your business with
              PixelMart.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <div className="flex items-center">
                <div className="flex -space-x-3">
                  <div className="flex size-10 items-center justify-center rounded-full border-[3px] border-white bg-[#E5C7FF] text-xs font-bold text-[#64219A]">
                    PM
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-full border-[3px] border-white bg-[#D5C8F8] text-xs font-bold text-[#492A83]">
                    DS
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-full border-[3px] border-white bg-[#B875E7] text-xs font-bold text-white">
                    +
                  </div>
                </div>
                <span className="ml-3 text-sm font-bold text-[#292333] sm:text-base">
                  Creator Community
                </span>
              </div>

              <Link
                href="#apply"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#A51DDB] to-[#7917C5] px-8 text-base font-bold text-white shadow-[0_9px_25px_rgba(145,28,205,0.25)] transition-all hover:-translate-y-1 hover:shadow-[0_13px_30px_rgba(145,28,205,0.35)]"
              >
                Start Selling
                <ArrowRight className="size-5" />
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#71677C]">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-[#8D27C9]" />
                Free application
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-[#8D27C9]" />
                Secure platform
              </span>
            </div>
          </div>

          
{/* Right visual */}
<div className="relative mx-auto flex w-full max-w-[510px] flex-col items-center gap-4 py-3">
  {/* Decorative dots */}
  <div
    aria-hidden="true"
    className="absolute left-4 top-24 grid grid-cols-4 gap-3 opacity-70"
  >
    {Array.from({ length: 16 }).map((_, index) => (
      <span
        key={index}
        className="size-1 rounded-full bg-[#8222B8]"
      />
    ))}
  </div>

  {/* Customer card - above image */}
  <div className="relative z-10 flex w-full justify-end pr-2 sm:pr-5">
    <div className="w-[190px] rounded-2xl border border-white/80 bg-white p-4 shadow-[0_12px_35px_rgba(54,29,73,0.13)]">
      <p className="text-xs font-semibold text-[#8124B9]">
        Your Customers
      </p>
      <div className="mt-2 flex items-center gap-2">
        <Users className="size-5 text-[#9228C8]" />
        <span className="text-2xl font-bold text-[#21182A]">
          Grow
        </span>
      </div>
      <p className="mt-1 text-xs text-[#777080]">
        Reach more digital buyers
      </p>
    </div>
  </div>

  {/* Portrait image - no text overlay */}
  <div className="relative z-0 mx-auto aspect-[0.88] w-[72%] overflow-hidden rounded-[22px] bg-linear-to-br from-[#D99BF5] via-[#C27BEA] to-[#A84DD5] shadow-[0_25px_70px_rgba(124,37,174,0.2)] sm:w-[70%]">
    <Image
      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=90"
      alt="Digital creator and online seller"
      fill
      unoptimized
      sizes="(max-width: 768px) 70vw, 360px"
      className="object-cover object-center"
    />
  </div>

  {/* Sales card - below image */}
  <div className="relative z-10 flex w-full justify-start pl-2 sm:pl-5">
    <div className="flex w-[190px] items-center gap-3 rounded-2xl border border-white/80 bg-white p-4 shadow-[0_12px_35px_rgba(54,29,73,0.13)]">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F2E3FC] text-[#9228C8]">
        <TrendingUp className="size-5" />
      </div>
      <div>
        <p className="text-xs font-semibold text-[#8124B9]">
          Sales summary
        </p>
        <p className="mt-1 text-xl font-bold text-[#21182A]">
          Your store
        </p>
        <p className="text-[11px] text-[#777080]">
          Track your progress
        </p>
      </div>
    </div>
  </div>

  <div
    aria-hidden="true"
    className="absolute right-5 top-20 size-3 rounded-full bg-[#A923DE] shadow-[0_0_18px_7px_rgba(169,35,222,0.25)]"
  />
</div>

        </div>
      </section>

      {/* Features */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            first="Our"
            second="Features"
            subtitle="Best features that boost your business"
          />

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-[#EEE5F4] bg-white p-6 shadow-[0_5px_25px_rgba(56,24,77,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#DDB8F1] hover:shadow-[0_14px_35px_rgba(110,35,150,0.09)]"
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F5E9FC] text-[#9224C9] transition-colors group-hover:bg-[#9224C9] group-hover:text-white">
                    <Icon className="size-6" />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#21182A]">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#777080]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Application */}
      <section
        id="apply"
        className="scroll-mt-28 bg-[linear-gradient(135deg,#FBF5FF_0%,#F5E9FC_100%)] px-5 py-16 sm:px-8 sm:py-20 lg:px-10"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C9F4] bg-white/80 px-4 py-2 text-xs font-semibold text-[#8124B9]">
              <Zap className="size-3.5" />
              Start your seller journey
            </div>

            <h2 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-[#21182A] sm:text-4xl">
              Ready to turn your creativity into{" "}
              <span className="bg-linear-to-r from-[#A51DDB] to-[#7116B8] bg-clip-text text-transparent">
                income?
              </span>
            </h2>

            <p className="mt-4 leading-7 text-[#71677C]">
              Create your seller application and tell us about your digital
              products. Our team will review your application before you get
              access to seller features.
            </p>

            <div className="mt-7 space-y-4">
              {[
                "Submit your store information",
                "Wait for application review",
                "Get approved and publish products",
              ].map((item, index) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#9224C9] text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-[#40364B]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border border-white bg-white p-3 shadow-[0_20px_65px_rgba(92,37,122,0.10)] sm:p-5">
            <SellerApplicationPanel />
          </div>
        </div>
      </section>
    </div>
  );
}
