import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeDollarSign,
  Copyright,
  Gavel,
  PackageCheck,
  Scale,
  UserRoundX,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | PixelMart",
  description:
    "The rules that govern buying, selling and using PixelMart — including licensing, refunds, payouts and account conduct.",
};

const LAST_UPDATED = "22 December 2026";

const SECTIONS = [
  {
    id: "acceptance",
    icon: Scale,
    title: "Acceptance of these terms",
    body: [
      "By creating an account, browsing PixelMart or purchasing a product you agree to these Terms of Service. If you do not agree, do not use the marketplace.",
      "We may update these terms from time to time. Material changes will be announced on the marketplace; continuing to use PixelMart after an update means you accept the revised terms.",
    ],
  },
  {
    id: "accounts",
    icon: UserRoundX,
    title: "Accounts and conduct",
    body: [
      "You must provide accurate information and keep your credentials secure. You are responsible for everything that happens under your account.",
      "One person may not operate multiple accounts to manipulate ratings, approvals or payouts.",
      "We may block accounts that post unlawful content, infringe copyright, attempt to circumvent the payment flow or otherwise harm the marketplace. Blocking revokes all access immediately.",
    ],
  },
  {
    id: "selling",
    icon: PackageCheck,
    title: "Selling on PixelMart",
    body: [
      "You must own or hold the rights to everything you upload. Listing stolen, unlicensed or plagiarised material is grounds for immediate removal and a permanent ban.",
      "Every product is reviewed before publication. Approval is not guaranteed, and rejection reasons are provided so you can fix and resubmit.",
      "Editing a published product returns it to the review queue — the live listing keeps its previous approved version until the new one is approved.",
      "Prices are set by you and must be between $0.01 and $10,000, listed in USD.",
    ],
  },
  {
    id: "buying",
    icon: BadgeDollarSign,
    title: "Buying and licensing",
    body: [
      "A purchase grants you a non-exclusive licence to use the product under the licence terms stated on its product page. It does not transfer ownership or copyright to you.",
      "You may not resell, redistribute or re-license a downloaded product as your own, unless the product's licence explicitly allows it.",
      "Prices are shown in USD. Your bank or gateway may apply its own conversion fees.",
    ],
  },
  {
    id: "payments",
    icon: BadgeDollarSign,
    title: "Payments, commission and payouts",
    body: [
      "Payments are processed by Stripe and SSLCommerz. PixelMart never sees or stores your full card number.",
      "An order is only marked as paid after the gateway confirms it server-side or a signed webhook verifies it. Client-side claims are never trusted.",
      "PixelMart keeps a 10% commission on each verified sale; creators receive the remaining 90%.",
      "Sales that are later refunded, charged back or found fraudulent do not count towards creator earnings.",
    ],
  },
  {
    id: "refunds",
    icon: Gavel,
    title: "Refunds",
    body: [
      "Because PixelMart sells instant digital downloads, all sales are final once the file has been made available to you.",
      "If a file is corrupt, missing or materially different from its description, contact support within 14 days of purchase and we will investigate. Approved refunds are returned through the original payment method.",
      "Chargebacks filed in bad faith may result in account suspension.",
    ],
  },
  {
    id: "ip",
    icon: Copyright,
    title: "Intellectual property",
    body: [
      "Creators retain copyright in their work. PixelMart's name, logo, site design and code are owned by PixelMart and may not be copied without permission.",
      "If you believe a listing infringes your copyright, email abuse@pixelmart.example.com with the product link and proof of ownership. We remove confirmed infringements promptly.",
    ],
  },
] as const;

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        Legal
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Last updated {LAST_UPDATED}
      </p>

      <div className="mt-6 rounded-2xl border bg-muted/30 p-5 text-sm leading-6 text-muted-foreground">
        These terms are a binding agreement between you and PixelMart. They
        cover buying, selling, licensing, payments and what happens when
        someone breaks the rules. Please read them before using the
        marketplace.
      </div>

      <div className="mt-10 space-y-10">
        {SECTIONS.map((section, index) => {
          const Icon = section.icon;
          return (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
            >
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
        Questions about these terms?{" "}
        <Link
          href="/contact"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Contact us
        </Link>
        . See also our{" "}
        <Link
          href="/privacy"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Privacy Policy
        </Link>
        .
      </div>
    </div>
  );
}
