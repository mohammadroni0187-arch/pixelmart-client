import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, Database, Lock, ShieldCheck, Trash2, UserCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | PixelMart",
  description:
    "How PixelMart collects, uses, stores and protects your personal information when you buy or sell on the marketplace.",
};

const LAST_UPDATED = "22 December 2026";

const SECTIONS = [
  {
    id: "what-we-collect",
    icon: Database,
    title: "Information we collect",
    body: [
      "Account details you provide when signing up: name, email address and (optionally) a profile photo.",
      "Order records: the products you bought, amounts, currency, order status and the gateway's transaction identifiers. Card numbers are never stored by PixelMart — they are handled entirely by Stripe or SSLCommerz.",
      "Content you publish as a seller: product titles, descriptions, tags, preview images and uploaded files.",
      "Reviews you write, including the rating and comment, tied to products you genuinely purchased.",
      "Basic technical data such as your browser and the time of each request, used for security and abuse prevention.",
    ],
  },
  {
    id: "how-we-use-it",
    icon: UserCheck,
    title: "How we use your information",
    body: [
      "To create and secure your account, and to keep you signed in across sessions.",
      "To process orders, unlock downloads and pay creators their share of each sale.",
      "To show product pages, ratings and seller information that other users rely on.",
      "To detect fraud, block abusive accounts and enforce our Terms of Service.",
      "To respond to support requests you send us.",
    ],
  },
  {
    id: "what-we-never-do",
    icon: Lock,
    title: "What we never do",
    body: [
      "We never sell your personal information, and we never share it with advertisers.",
      "We never store full payment card details — payments are tokenised by the gateway.",
      "We never expose your password: it is stored only as a salted hash created by Better Auth.",
      "We never send your AI recommendation queries to anyone other than the configured AI provider, and no account data is included with them.",
    ],
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "Cookies",
    body: [
      "PixelMart uses a single session cookie (`better-auth.session_token`) to keep you signed in. It contains an opaque session identifier — no personal data — and expires after the session lifetime set by the server.",
      "We do not use third-party advertising or tracking cookies. Shopping cart contents are stored server-side against your account, not in your browser.",
    ],
  },
  {
    id: "sharing",
    icon: ShieldCheck,
    title: "Who we share data with",
    body: [
      "Payment gateways (Stripe, SSLCommerz) — strictly to execute the transaction you initiated.",
      "Cloudinary — to store product files and images. Product files are stored privately and only released through short-lived signed URLs to the buyer who paid.",
      "Our AI provider — only the text of your product search query, never your identity or order history.",
      "Authorities — when we are legally required to do so.",
    ],
  },
  {
    id: "your-rights",
    icon: Trash2,
    title: "Your choices and rights",
    body: [
      "You can view and edit your profile at any time from your dashboard.",
      "You can delete your reviews, and moderators may remove reviews that break our rules.",
      "You can request a copy of your data or the deletion of your account by contacting support@pixelmart.example.com. We action verified deletion requests within 30 days, except where we must retain transaction records for tax or fraud-prevention purposes.",
    ],
  },
] as const;

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        Legal
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Last updated {LAST_UPDATED}
      </p>

      <div className="mt-6 rounded-2xl border bg-muted/30 p-5 text-sm leading-6 text-muted-foreground">
        This policy explains what PixelMart does with your information when you
        buy, sell or browse the marketplace. It applies to both buyers and
        sellers. By creating an account you agree to the collection described
        here.
      </div>

      <div className="mt-10 space-y-10">
        {SECTIONS.map((section, index) => {
          const Icon = section.icon;
          return (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2
                    id={`${section.id}-heading`}
                    className="mt-0.5 text-xl font-semibold tracking-tight"
                  >
                    {section.title}
                  </h2>
                </div>
              </div>
              <ul className="mt-4 space-y-3 pl-12 text-sm leading-7 text-muted-foreground">
                {section.body.map((paragraph) => (
                  <li key={paragraph} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-4 top-3 size-1.5 rounded-full bg-border"
                    />
                    {paragraph}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
        Questions about this policy?{" "}
        <Link
          href="/contact"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Contact us
        </Link>{" "}
        and we&apos;ll answer within one business day. See also our{" "}
        <Link
          href="/terms"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Terms of Service
        </Link>
        .
      </div>
    </div>
  );
}
