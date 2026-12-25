import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin } from "lucide-react";

import { BrandLogo } from "@/components/ui/brand-logo";

// Read once per server process: Cache Components rejects `new Date()` calls
// during render, and the year is stable for every request within a process.
const CURRENT_YEAR = new Date().getFullYear();

type FooterLink = { label: string; href: string };

const MARKETPLACE_LINKS: FooterLink[] = [
  { label: "Explore Products", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "New & trending", href: "/products?sort=newest" },
  { label: "Best selling", href: "/products?sort=best_selling" },
];

const CREATOR_LINKS: FooterLink[] = [
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "Seller Dashboard", href: "/seller" },
  { label: "About PixelMart", href: "/about" },
  { label: "Contact us", href: "/contact" },
];

const ACCOUNT_LINKS: FooterLink[] = [
  { label: "Sign In", href: "/login" },
  { label: "Sign Up", href: "/signup" },
  { label: "Buyer Dashboard", href: "/buyer" },
  { label: "Cart", href: "/cart" },
];

const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "My Profile", href: "/profile" },
];

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/mohammadroni0187-arch",
  },
  {
    label: "X (Twitter)",
    href: "https://x.com",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/md-roni-2034733a2/",
  },
] as const;

const FooterColumn = ({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) => (
  <div>
    <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/55 uppercase">
      <span
        aria-hidden="true"
        className="h-3.5 w-1 shrink-0 rounded-full bg-violet-400"
      />
      {title}
    </h3>
    <ul className="mt-4 space-y-3 text-sm">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="inline-flex rounded-md text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-pm-night"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Footer = () => {
  return (
    <footer className="relative mt-auto overflow-hidden bg-pm-night text-white">
      <div
        aria-hidden="true"
        className="pm-gradient-footer pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -right-24 size-[30rem] rounded-full bg-violet-600/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -left-24 size-[26rem] rounded-full bg-indigo-500/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-violet-300/50 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start gap-5 md:col-span-2 lg:col-span-4">
            <BrandLogo
              inverted
              className="focus-visible:ring-offset-pm-night"
            />
            <p className="max-w-sm text-sm leading-7 text-white/65">
              Discover and purchase quality digital products from independent
              creators. Creators keep 90% of every verified sale.
            </p>

            <div className="space-y-2.5 text-sm text-white/60">
              <p className="flex items-center gap-2.5">
                <Mail
                  aria-hidden="true"
                  className="size-4 shrink-0 text-violet-300"
                />
                <a
                  href="mailto:support@pixelmart.dev"
                  className="rounded-md transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-pm-night"
                >
                  support@pixelmart.dev
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin
                  aria-hidden="true"
                  className="size-4 shrink-0 text-violet-300"
                />
                <span>Remote-first · Serving creators worldwide</span>
              </p>
            </div>

            <Link
              href="/become-a-seller"
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300/40 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-pm-night motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Become a seller
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:border-violet-300/35 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-pm-night"
                >
                  {social.label}
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4 md:col-span-2 lg:col-span-8">
            <FooterColumn title="Marketplace" links={MARKETPLACE_LINKS} />
            <FooterColumn title="For Creators" links={CREATOR_LINKS} />
            <FooterColumn title="Account" links={ACCOUNT_LINKS} />
            <FooterColumn title="Legal" links={LEGAL_LINKS} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>© {CURRENT_YEAR} PixelMart. All rights reserved.</p>
          <p>All prices are listed in USD.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
