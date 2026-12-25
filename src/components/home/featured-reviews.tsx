"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  MessageSquare,
  Quote,
  ShieldCheck,
  Star,
} from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { fetchFeaturedReviews, type Review } from "@/lib/reviews";
import { cn } from "@/lib/utils";

const REVIEW_LIMIT = 6;

/** Real review cards sit in a balanced three-column row on desktop. */
const REVIEW_GRID =
  "grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3";

const CARD_SHADOW =
  "shadow-[0_18px_46px_-34px_rgba(76,29,149,0.45)]";

/** Compact byline date so "Verified buyer · Dec 23, 2026" fits a card. */
function formatBylineDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

type ReviewsState =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready";
      reviews: Review[];
      averageRating: number;
      reviewCount: number;
    };

/** Partial-fill average stars used by the summary tile. */
function AverageStars({ rating }: { rating: number }) {
  return (
    <span
      role="img"
      aria-label={`Average rating ${rating.toFixed(1)} out of 5`}
      className="inline-flex items-center gap-1"
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fillPercent =
          Math.max(0, Math.min(1, rating - index)) * 100;
        return (
          <span key={index} className="relative size-4">
            <Star
              aria-hidden="true"
              className="absolute inset-0 size-4 fill-muted text-muted-foreground/25"
            />
            <span
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${fillPercent}%` }}
            >
              <Star
                aria-hidden="true"
                className="size-4 fill-amber-400 text-amber-400"
              />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Right-hand review strip on the home page. Reads the public
 * `GET /api/reviews/featured` endpoint, so only real, non-moderated reviews of
 * currently approved products are shown. When the live catalogue holds fewer
 * than three reviews, factual rating/verification tiles fill the remaining
 * columns of the three-card row — no invented testimonials or reviewers.
 */
export function FeaturedReviews() {
  const [state, setState] = useState<ReviewsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchFeaturedReviews(REVIEW_LIMIT, controller.signal)
      .then((data) => {
        if (!active) return;
        setState({
          status: "ready",
          reviews: data.reviews,
          averageRating: data.averageRating,
          reviewCount: data.reviewCount,
        });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortLike(cause)) return;
        setState({ status: "error" });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  if (state.status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/25 bg-card/85 px-4 py-12 text-center shadow-pm-card">
        <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/15">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">
          Reviews can&apos;t be loaded right now.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (state.status === "loading") {
    return (
      <div
        role="status"
        aria-label="Loading customer reviews"
        className={REVIEW_GRID}
      >
        <span className="sr-only">Loading customer reviews…</span>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className={cn(
              "flex min-h-[15.5rem] h-full flex-col rounded-2xl border border-border/70 bg-card/85 p-5 sm:p-6",
              CARD_SHADOW
            )}
          >
            <div className="space-y-2.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-4/5" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
            <div className="mt-5 flex items-center gap-1">
              {Array.from({ length: 5 }, (_, starIndex) => (
                <Skeleton key={starIndex} className="size-4 rounded-sm" />
              ))}
            </div>
            <div className="mt-auto flex items-center gap-3 pt-6">
              <Skeleton className="size-10 shrink-0 rounded-full ring-2 ring-border/50" />
              <span className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </span>
            </div>
            <Skeleton className="mt-4 h-8 w-full rounded-lg border-t border-border/60" />
          </div>
        ))}
      </div>
    );
  }

  const { reviews, averageRating, reviewCount } = state;

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-card/80 px-4 py-14 text-center shadow-pm-card">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground ring-1 ring-border/60">
          <MessageSquare aria-hidden="true" className="size-6" />
        </span>
        <p className="mt-1 text-sm font-medium">No reviews yet</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Reviews appear here as soon as verified buyers share what they think
          of a product.
        </p>
        <Link
          href="/products"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "mt-2 gap-2 rounded-full px-4",
          })}
        >
          Browse products
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  const showAverageTile = reviews.length < 3;
  const showTrustTile = reviews.length < 2;

  return (
    <ul className={REVIEW_GRID}>
      {reviews.map((review, index) => {
        const dateLabel = formatBylineDate(review.createdAt);
        return (
          <li key={review._id} className="min-w-0">
            <MotionReveal
              delay={Math.min(index, 5) * 0.05}
              className="h-full w-full"
            >
              <article
                className={cn(
                  "relative flex h-full min-h-[15.5rem] w-full flex-col overflow-hidden rounded-2xl border border-[#e2dff5] bg-linear-to-br from-white via-white to-[#f3f0ff] p-5 text-left backdrop-blur transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/35 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6 dark:border-border/70 dark:from-card dark:via-card dark:to-accent/30",
                  CARD_SHADOW
                )}
              >
                <Quote
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-4 size-8 text-primary/20 sm:size-9"
                />

                <p className="pr-7 text-[15px] leading-7 font-medium break-words text-foreground/90">
                  {review.comment}
                </p>

                <div
                  role="img"
                  aria-label={`Rated ${review.rating} out of 5`}
                  className="mt-4 flex items-center gap-1"
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star
                      key={value}
                      aria-hidden="true"
                      className={cn(
                        "size-4",
                        value <= review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "fill-muted text-muted-foreground/25"
                      )}
                    />
                  ))}
                </div>

                <div className="mt-auto flex items-center gap-3 pt-5">
                  <UserAvatar
                    name={review.userName}
                    image={review.userImage}
                    decorative
                    className="size-10 text-sm shadow-sm ring-2 ring-card"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold tracking-tight text-foreground">
                      {review.userName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      Verified buyer{dateLabel ? ` · ${dateLabel}` : ""}
                    </p>
                  </div>
                </div>

                {review.product && (
                  <Link
                    href={`/products/${encodeURIComponent(review.product._id)}`}
                    title={review.product.title}
                    className="group mt-4 inline-flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span className="truncate">on {review.product.title}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    />
                  </Link>
                )}
              </article>
            </MotionReveal>
          </li>
        );
      })}

      {showAverageTile && (
        <li className="min-w-0">
          <div
            className={cn(
              "flex h-full min-h-[15.5rem] flex-col justify-between rounded-2xl border border-primary/20 bg-linear-to-br from-primary/[0.08] via-card to-accent/25 p-5 sm:p-6",
              CARD_SHADOW
            )}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[10px] leading-none font-bold tracking-[0.09em] text-primary uppercase">
                <BadgeCheck aria-hidden="true" className="size-3.5" />
                Verified average
              </span>
              <p className="mt-4 flex items-end gap-1.5">
                <span className="text-[2.75rem] leading-none font-extrabold tracking-[-0.04em] text-foreground tabular-nums">
                  {averageRating.toFixed(1)}
                </span>
                <span className="pb-1 text-sm font-semibold text-muted-foreground">
                  / 5
                </span>
              </p>
              <div className="mt-3">
                <AverageStars rating={averageRating} />
              </div>
            </div>
            <div className="mt-6 border-t border-border/60 pt-4">
              <p className="text-sm font-bold text-foreground">
                From {reviewCount} verified{" "}
                {reviewCount === 1 ? "review" : "reviews"}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Average rating across approved PixelMart listings.
              </p>
            </div>
          </div>
        </li>
      )}

      {showTrustTile && (
        <li className="min-w-0 sm:col-span-2 lg:col-span-1">
          <div
            className={cn(
              "flex h-full min-h-[15.5rem] flex-col justify-between rounded-2xl border border-border/70 bg-card/85 p-5 sm:p-6",
              CARD_SHADOW
            )}
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/15 dark:text-emerald-300">
              <ShieldCheck aria-hidden="true" className="size-5.5" />
            </span>
            <div className="mt-6">
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Verified purchases only
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Only buyers with a completed order can leave a review — no
                anonymous ratings or invented testimonials.
              </p>
              <Link
                href="/products"
                className="group mt-4 inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                Browse products
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </Link>
            </div>
          </div>
        </li>
      )}
    </ul>
  );
}

/** Mirrors `isAbortError` without importing the products module here. */
function isAbortLike(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}
