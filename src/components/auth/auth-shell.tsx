
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Code2,
  Crown,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";

const ASSET_TYPES = [
  { icon: LayoutTemplate, label: "Templates" },
  { icon: Palette, label: "UI Kits" },
  { icon: ImageIcon, label: "Graphics" },
  { icon: BookOpen, label: "E-books" },
  { icon: Code2, label: "Source Code" },
];

const PANEL_POINTS = [
  {
    icon: ShieldCheck,
    text: "Hand-approved listings from independent creators.",
  },
  {
    icon: Zap,
    text: "Clear USD pricing on every digital product.",
  },
  {
    icon: BadgeCheck,
    text: "Templates, tools, graphics and more in one place.",
  },
];

function MarketplaceIllustration() {
  return (
    <div className="relative mx-auto mt-9 h-[230px] w-full max-w-[440px]">
      {/* Ambient glow */}
      <div className="absolute inset-x-12 top-8 h-40 rounded-full bg-fuchsia-500/30 blur-[65px]" />

      {/* Decorative orbit */}
      <div className="absolute left-1/2 top-1/2 size-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="absolute left-1/2 top-1/2 size-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />

      {/* Floating image tile */}
      <div className="absolute left-[8%] top-4 flex size-14 rotate-[-9deg] items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-purple-100 shadow-xl backdrop-blur-md">
        <ImageIcon className="size-7" />
      </div>

      {/* Floating code tile */}
      <div className="absolute right-[9%] top-3 flex size-16 rotate-[8deg] items-center justify-center rounded-2xl border border-white/20 bg-linear-to-br from-[#A64CFF] to-[#6416C7] text-white shadow-xl">
        <Code2 className="size-8" />
      </div>

      {/* Laptop screen */}
      <div className="absolute left-1/2 top-[48px] w-[65%] -translate-x-1/2">
        <div className="relative rounded-t-2xl border-[5px] border-[#29204E] bg-linear-to-br from-[#F7ECFF] to-[#D9B9FF] p-3 shadow-[0_0_45px_rgba(173,95,255,0.35)]">
          <div className="absolute inset-x-0 top-0 h-1 bg-white/70" />

          <div className="flex h-[112px] flex-col items-center justify-center rounded-lg bg-linear-to-br from-white to-[#E9D8FF]">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-[#9C37F0] to-[#6514C7] text-white shadow-lg">
              <ShoppingBag className="size-7" />
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="h-1.5 w-9 rounded-full bg-[#A96CEB]" />
              <span className="h-1.5 w-5 rounded-full bg-[#D3B4F0]" />
              <span className="h-1.5 w-7 rounded-full bg-[#D3B4F0]" />
            </div>
          </div>
        </div>

        {/* Laptop base */}
        <div className="relative -mx-5 h-3 rounded-b-[50%] bg-linear-to-b from-[#D6C3F2] to-[#8065B8] shadow-[0_12px_22px_rgba(0,0,0,0.3)]" />
      </div>

      {/* Floating crown */}
      <div className="absolute right-[3%] bottom-9 flex size-12 rotate-[10deg] items-center justify-center rounded-xl border border-white/20 bg-white/15 text-amber-300 shadow-xl backdrop-blur-md">
        <Crown className="size-6" />
      </div>

      {/* Floating product tile */}
      <div className="absolute bottom-8 left-[7%] flex size-11 rotate-[-12deg] items-center justify-center rounded-xl border border-white/20 bg-[#7626D0] text-white shadow-xl">
        <Sparkles className="size-5" />
      </div>

      <span className="absolute left-[24%] top-0 size-2 rounded-full bg-purple-300 shadow-[0_0_15px_5px_rgba(196,150,255,0.5)]" />
      <span className="absolute right-[20%] bottom-2 size-2 rounded-full bg-fuchsia-300 shadow-[0_0_15px_5px_rgba(232,121,249,0.5)]" />
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100svh-5rem)] xl:grid-cols-[0.92fr_1.08fr]">
      {/* Left marketplace panel */}
      <aside className="relative isolate hidden overflow-hidden bg-[#10072D] px-8 py-8 text-white xl:flex xl:flex-col xl:justify-between 2xl:px-12 2xl:py-9">
        {/* Background effects */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px)] [background-size:42px_42px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-[-8rem] size-[35rem] rounded-full bg-violet-700/40 blur-[120px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 size-[28rem] rounded-full bg-fuchsia-600/30 blur-[120px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-10rem] top-1/3 size-[35rem] rounded-full border border-white/[0.07]"
        />

        {/* Brand */}
        <Link
          href="/"
          aria-label="PixelMart home"
          className="relative flex w-fit items-center gap-3"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-[#B8A4FF] to-[#8171F7] text-[#21114E] shadow-[0_0_25px_rgba(167,139,250,0.35)]">
            <ShoppingBag className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">
            PixelMart
          </span>
        </Link>

        {/* Main content */}
        <div className="relative mx-auto my-10 w-full max-w-[570px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-medium text-white/85 backdrop-blur">
            <Sparkles className="size-3.5 text-amber-300" />
            Digital Product Marketplace
          </div>

          <h2 className="mt-6 max-w-xl text-4xl leading-[1.12] font-bold tracking-tight 2xl:text-[3.25rem]">
            Quality digital products,{" "}
            <span className="bg-linear-to-r from-[#C8A5FF] via-[#E4B2FF] to-[#F3C7FF] bg-clip-text text-transparent">
              ready to download.
            </span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-7 text-white/65 2xl:text-base">
            Join a marketplace where every listing is reviewed before it goes
            live.
          </p>

          {/* Product categories */}
          <ul className="mt-6 flex max-w-lg flex-wrap gap-2">
            {ASSET_TYPES.map((asset) => {
              const Icon = asset.icon;

              return (
                <li
                  key={asset.label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/85 backdrop-blur transition-colors hover:bg-white/15"
                >
                  <Icon className="size-3.5 text-purple-200" />
                  {asset.label}
                </li>
              );
            })}
          </ul>

          {/* Decorative marketplace artwork */}
          <MarketplaceIllustration />

          {/* Benefits */}
          <ul className="mt-5 space-y-3.5">
            {PANEL_POINTS.map((point) => {
              const Icon = point.icon;

              return (
                <li
                  key={point.text}
                  className="flex items-center gap-3 text-sm text-white/75"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-purple-200">
                    <Icon className="size-4" />
                  </span>
                  {point.text}
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">
          All prices are listed in USD.
        </p>
      </aside>

      {/* Right form area */}
      <section className="relative isolate flex min-w-0 items-center justify-center overflow-hidden bg-linear-to-br from-[#F0ECFF] via-[#F9F8FF] to-[#EDEAFF] px-4 py-7 dark:from-[#17102A] dark:via-[#100D1C] dark:to-[#211331] sm:px-8 sm:py-10 xl:px-10 2xl:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-32 size-[26rem] rounded-full bg-violet-400/20 blur-[110px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-[25rem] rounded-full bg-fuchsia-400/15 blur-[110px]"
        />

        <div className="relative mx-auto w-full max-w-[540px]">
          {/* Mobile brand */}
          <Link
            href="/"
            aria-label="PixelMart home"
            className="mb-5 flex items-center gap-3 xl:hidden"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-600 to-purple-700 text-white shadow-lg shadow-violet-600/20">
              <ShoppingBag className="size-5" />
            </span>
            <span className="text-xl font-bold tracking-tight text-[#21133D] dark:text-white">
              PixelMart
            </span>
          </Link>

          {/* Form card */}
          <div className="rounded-[26px] border border-white/80 bg-white/95 p-5 text-[#21182A] shadow-[0_28px_80px_-35px_rgba(64,35,120,0.32)] backdrop-blur-xl dark:border-white/10 dark:bg-[#1D172A]/95 dark:text-white dark:shadow-[0_28px_80px_-35px_rgba(0,0,0,0.75)] sm:p-8 2xl:p-9">
            <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-linear-to-br from-[#A22CF0] to-[#6725D5] text-white shadow-lg shadow-purple-600/20">
              <ShoppingBag className="size-5" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-[2rem]">
              {title}
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#77718A] dark:text-gray-400">
              {subtitle}
            </p>

            {children}
          </div>

          <p className="mt-5 text-center text-xs text-[#827A98] dark:text-gray-500">
            Secure access to your PixelMart account
            <ArrowUpRight className="ml-1 inline size-3" />
          </p>
        </div>
      </section>
    </div>
  );
}
