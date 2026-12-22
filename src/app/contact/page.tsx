import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact | PixelMart",
  description:
    "Get in touch with the PixelMart team about products, payments, seller applications or account issues.",
};

const CHANNELS = [
  {
    icon: Mail,
    title: "Email support",
    value: "support@pixelmart.example.com",
    description:
      "Best for account, order and payment questions. We reply within one business day.",
    href: "mailto:support@pixelmart.example.com",
    action: "Compose email",
  },
  {
    icon: MessageSquare,
    title: "Seller & product questions",
    value: "creators@pixelmart.example.com",
    description:
      "Listing reviews, rejection reasons, payouts and product submissions.",
    href: "mailto:creators@pixelmart.example.com",
    action: "Email the creator team",
  },
  {
    icon: ShieldAlert,
    title: "Report a problem",
    value: "abuse@pixelmart.example.com",
    description:
      "Copyright issues, suspicious listings or anything that looks wrong.",
    href: "mailto:abuse@pixelmart.example.com",
    action: "Report an issue",
  },
] as const;

const FAQ = [
  {
    question: "When do I get access to my download?",
    answer:
      "Immediately after your payment is confirmed by the gateway. Open Buyer Dashboard → Downloads and the file appears there, backed by a signed private link that only your account can use.",
  },
  {
    question: "How do I become a seller?",
    answer:
      "Create an account, open the Become a Seller page and submit your application. Our team reviews it and you'll see the status — pending, approved or rejected — right on that page.",
  },
  {
    question: "Why was my product rejected?",
    answer:
      "Every rejection includes a reason on your Seller Dashboard. Fix the issue and resubmit; edited products automatically return to the review queue.",
  },
  {
    question: "What commission does PixelMart take?",
    answer:
      "10% of each verified sale. Creators keep the remaining 90%. There are no listing fees and no monthly charges.",
  },
] as const;

export default function ContactPage() {
  return (
    <>
      <section className="border-b bg-muted/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Contact
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Talk to a real person
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Whether it&apos;s an order that didn&apos;t go through, a product
            question or your seller application — pick a channel below and
            we&apos;ll take it from there.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/about"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              About PixelMart
            </Link>
            <Link
              href="/terms"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Contact channels" className="border-b bg-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {CHANNELS.map((channel) => {
              const Icon = channel.icon;
              return (
                <div
                  key={channel.title}
                  className="flex flex-col rounded-2xl border bg-card p-6"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h2 className="mt-4 font-semibold">{channel.title}</h2>
                  <p className="mt-1 break-words font-medium text-sm">
                    {channel.value}
                  </p>
                  <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                    {channel.description}
                  </p>
                  <a
                    href={channel.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
                  >
                    {channel.action}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </div>
              );
            })}
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Clock aria-hidden="true" className="size-4" />
            Support hours: Monday–Friday, 09:00–18:00 UTC. Payment incidents are
            handled around the clock.
          </p>
        </div>
      </section>

      <section aria-label="Frequently asked questions" className="bg-background">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Quick answers
          </h2>
          <dl className="mt-8 divide-y">
            {FAQ.map((item) => (
              <div key={item.question} className="py-5">
                <dt className="font-medium">{item.question}</dt>
                <dd className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 rounded-2xl border bg-muted/30 p-5">
            <p className="text-sm text-muted-foreground">
              Looking for policies? Read our{" "}
              <Link href="/privacy" className="font-medium text-foreground underline-offset-4 hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="font-medium text-foreground underline-offset-4 hover:underline">
                Terms of Service
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
