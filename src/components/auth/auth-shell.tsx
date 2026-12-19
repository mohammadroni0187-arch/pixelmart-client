import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";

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
    <div className="grid lg:grid-cols-2">
      {/* Branded panel */}
      <aside className="relative isolate hidden overflow-hidden bg-zinc-950 px-8 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-lines opacity-70 [mask-image:radial-gradient(ellipse_90%_70%_at_30%_20%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 size-[26rem] rounded-full bg-violet-600/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-fuchsia-600/15 blur-[100px]"
        />

        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white text-zinc-950">
            <ShoppingBag aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">PixelMart</span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">
            Quality digital products,{" "}
            <span className="text-gradient-glow">ready to download.</span>
          </h2>
          <p className="mt-3 text-white/60">
            Join a marketplace where every listing is reviewed before it goes
            live.
          </p>

          <ul className="mt-8 space-y-4">
            {PANEL_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.text} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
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
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:min-h-[calc(100vh-4rem)] xl:px-14">
        <div className="mx-auto w-full max-w-md">
          {/* Compact brand mark for mobile / narrow layouts */}
          <Link
            href="/"
            className="mb-8 flex items-center gap-2 lg:hidden"
            aria-label="PixelMart home"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag aria-hidden="true" className="size-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">PixelMart</span>
          </Link>

          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>

          {children}
        </div>
      </div>
    </div>
  );
}
