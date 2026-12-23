import Link from "next/link";
import { Mail, MapPin, ShoppingBag } from "lucide-react";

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
    <h3 className="mb-3 text-sm font-semibold tracking-wide text-white">
      {title}
    </h3>
    <ul className="space-y-2.5 text-sm text-slate-400">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="transition-colors hover:text-white"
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
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#091127] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-0 size-96 rounded-full bg-indigo-600/15 blur-[110px]" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-6 lg:px-8">
        <div className="space-y-4 lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">PixelMart</span>
          </Link>
          <p className="max-w-xs text-sm leading-6 text-slate-400">
            Discover and purchase quality digital products from independent
            creators. Creators keep 90% of every verified sale.
          </p>

          <div className="space-y-1.5 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <Mail aria-hidden="true" className="size-3.5 shrink-0" />
              <a
                href="mailto:support@pixelmart.dev"
                className="transition-colors hover:text-white"
              >
                support@pixelmart.dev
              </a>
            </p>
            <p className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
              <span>Remote-first · Serving creators worldwide</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-indigo-300/50 hover:bg-white/10 hover:text-white"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <FooterColumn title="Marketplace" links={MARKETPLACE_LINKS} />
        <FooterColumn title="For Creators" links={CREATOR_LINKS} />
        <FooterColumn title="Account" links={ACCOUNT_LINKS} />
        <FooterColumn title="Legal" links={LEGAL_LINKS} />
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {CURRENT_YEAR} PixelMart. All rights reserved.</p>
          <p>All prices are listed in USD.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
