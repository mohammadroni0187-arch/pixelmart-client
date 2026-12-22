import Link from "next/link";
import { ShoppingBag } from "lucide-react";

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
  { label: "Access denied", href: "/unauthorized" },
];

const FooterColumn = ({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) => (
  <div>
    <h3 className="mb-3 text-sm font-semibold tracking-wide">
      {title}
    </h3>
    <ul className="space-y-2 text-sm text-muted-foreground">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="transition-colors hover:text-foreground"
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
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">PixelMart</span>
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Discover and purchase quality digital products from independent
            creators.
          </p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Creators keep 90% of every verified sale.
          </p>
        </div>

        <FooterColumn title="Marketplace" links={MARKETPLACE_LINKS} />
        <FooterColumn title="For Creators" links={CREATOR_LINKS} />
        <FooterColumn title="Account" links={ACCOUNT_LINKS} />
        <FooterColumn title="Legal" links={LEGAL_LINKS} />
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>© {CURRENT_YEAR} PixelMart. All rights reserved.</p>
          <p>All prices are listed in USD.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
