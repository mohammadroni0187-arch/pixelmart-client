import Link from "next/link";
import type { ReactNode } from "react";
import {
  BadgeCheck,
  BookOpen,
  CodeXml,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

const PANEL_POINTS = [
  {
    icon: ShieldCheck,
    text: "Hand-approved listings from independent creators.",
  },
  {
    icon: BadgeCheck,
    text: "Clear USD pricing on every digital product.",
  },
  {
    icon: Sparkles,
    text: "Templates, tools, graphics and more in one place.",
  },
] as const;

/** Asset types sold on PixelMart — decorative labels, not product listings. */
const ASSET_TYPES = [
  { icon: LayoutTemplate, label: "Templates" },
  { icon: Palette, label: "UI kits" },
  { icon: ImageIcon, label: "Graphics" },
  { icon: BookOpen, label: "E-books" },
  { icon: CodeXml, label: "Source code" },
] as const;

/** Navy → deep purple brand gradient shared by the panel and mobile banner. */
const BRAND_GRADIENT =
  "bg-[linear-gradient(155deg,#060818_0%,#0e1236_38%,#1c0f4b_72%,#2e1166_100%)]";

/**
 * Shared split-screen layout for the /login and /signup routes:
 * a branded panel on the left, the form slot on the right.
 * Server-component friendly — interactive forms are passed in as children.
 */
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
    <div className="grid xl:min-h-[calc(100vh-4rem)] xl:grid-cols-[0.72fr_1.28fr]">
      {/* Branded panel */}
      <aside
        className={`relative isolate hidden overflow-hidden px-8 py-8 text-white xl:flex xl:flex-col xl:justify-between 2xl:px-12 2xl:py-9 ${BRAND_GRADIENT}`}
      >
        {/* Background grid, glows and rings (decorative) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-60 [mask-image:radial-gradient(ellipse_90%_70%_at_30%_20%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 bottom-[-6rem] size-[30rem] rounded-full bg-violet-600/30 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full bg-fuchsia-600/25 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/3 size-72 rounded-full bg-indigo-500/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-44 size-[34rem] -translate-y-1/2 rounded-full border border-white/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-28 size-[24rem] -translate-y-1/2 rounded-full border border-white/[0.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-12 size-[14rem] -translate-y-1/2 rounded-full border border-white/[0.05]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-16 size-1.5 rounded-full bg-violet-300 shadow-[0_0_14px_3px_rgba(196,181,253,0.7)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-44 right-32 size-1 rounded-full bg-fuchsia-300 shadow-[0_0_12px_3px_rgba(240,171,252,0.6)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-24 bottom-32 size-1.5 rounded-full bg-amber-200 shadow-[0_0_14px_3px_rgba(253,230,138,0.55)]"
        />

        <Link
          href="/"
          aria-label="PixelMart home"
          className="relative flex w-fit items-center gap-2.5"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-300 text-indigo-950 shadow-[0_0_24px_rgba(167,139,250,0.45)]">
            <ShoppingBag aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">PixelMart</span>
        </Link>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/70 backdrop-blur">
            <Sparkles aria-hidden="true" className="size-3.5 text-amber-300" />
            Digital Product Marketplace
          </span>

          <h2 className="mt-6 text-3xl leading-tight font-semibold tracking-tight xl:text-4xl">
            Quality digital products,{" "}
            <span className="text-gradient-glow">ready to download.</span>
          </h2>
          <p className="mt-4 text-white/60">
            Join a marketplace where every listing is reviewed before it goes
            live.
          </p>

          <ul
            aria-label="Asset types on PixelMart"
            className="mt-7 flex flex-wrap gap-2"
          >
            {ASSET_TYPES.map((asset) => {
              const Icon = asset.icon;
              return (
                <li
                  key={asset.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur"
                >
                  <Icon aria-hidden="true" className="size-3.5 text-violet-300" />
                  {asset.label}
                </li>
              );
            })}
          </ul>

          <ul className="mt-9 space-y-4">
            {PANEL_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.text} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-violet-200">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="text-sm leading-6 text-white/70">
                    {point.text}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative text-sm text-white/40">
          All prices are listed in USD.
        </p>
      </aside>

      {/* Form side */}
      <div className="relative isolate flex flex-col justify-center overflow-hidden bg-linear-to-br from-indigo-100 via-background to-violet-100 px-4 py-4 sm:px-8 sm:py-6 dark:from-indigo-950 dark:via-[#121b3a] dark:to-violet-950 xl:py-6 2xl:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-violet-300/20 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-72 rounded-full bg-indigo-300/15 blur-[100px]"
        />

        <div className="relative mx-auto w-full max-w-xl">
          {/* Compact brand banner for mobile / tablet layouts */}
          <Link
            href="/"
            aria-label="PixelMart home"
            className={`relative mb-3 flex items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-white shadow-lg shadow-violet-950/20 xl:hidden ${BRAND_GRADIENT}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-6 size-28 rounded-full bg-fuchsia-500/30 blur-[40px]"
            />
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-300 text-indigo-950">
              <ShoppingBag aria-hidden="true" className="size-5" />
            </span>
            <span className="relative min-w-0">
              <span className="block text-lg leading-tight font-bold tracking-tight">
                PixelMart
              </span>
              <span className="block truncate text-xs text-white/60">
                Quality digital products, ready to download.
              </span>
            </span>
          </Link>

          <div className="rounded-3xl border border-border/80 bg-card/95 p-4 text-card-foreground shadow-[0_24px_60px_-28px_rgba(46,17,102,0.3)] ring-1 ring-indigo-500/5 backdrop-blur dark:border-white/10 dark:shadow-[0_24px_60px_-28px_rgba(46,17,102,0.7)] dark:ring-white/5 sm:p-7 2xl:p-8">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}