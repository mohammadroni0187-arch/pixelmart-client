"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, MessageSquare, Star } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { fetchFeaturedReviews, formatReviewDate, type Review } from "@/lib/reviews";

const REVIEW_LIMIT = 6;

type ReviewsState =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready";
      reviews: Review[];
      averageRating: number;
      reviewCount: number;
    };

/**
 * "What customers are saying" strip on the home page. Reads the public
 * `GET /api/reviews/featured` endpoint, so only real, non-moderated reviews of
 * currently approved products are ever shown. An empty marketplace renders an
 * honest empty state instead of invented testimonials.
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
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-10 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">
          Reviews can&apos;t be loaded right now.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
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
        aria-busy="true"
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: REVIEW_LIMIT }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="space-y-3 rounded-2xl border bg-card p-5"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <span className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </span>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        ))}
      </div>
    );
  }

  const { reviews, averageRating, reviewCount } = state;

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border bg-muted/20 px-4 py-12 text-center">
        <MessageSquare aria-hidden="true" className="size-6 text-muted-foreground" />
        <p className="text-sm font-medium">No reviews yet</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Reviews appear here as soon as verified buyers share what they think
          of a product.
        </p>
        <Link
          href="/products"
          className={buttonVariants({ variant: "outline", size: "sm", className: "mt-2 gap-2" })}
        >
          Browse products
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      {reviewCount > 0 && (
        <p className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Star aria-hidden="true" className="size-4 fill-current text-yellow-500" />
            <span className="font-medium text-foreground">
              {averageRating.toFixed(1)}
            </span>
          </span>
          <span>
            average from {reviewCount} verified review{reviewCount === 1 ? "" : "s"}
          </span>
        </p>
      )}

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <li
            key={review._id}
            className="flex flex-col rounded-2xl border bg-card p-5"
          >
            <div className="flex items-center gap-3">
              <UserAvatar
                name={review.userName}
                image={review.userImage}
                decorative
                className="size-9 text-sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{review.userName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatReviewDate(review.createdAt)}
                </p>
              </div>
              <div
                aria-label={`Rated ${review.rating} out of 5`}
                className="flex shrink-0 gap-0.5"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    aria-hidden="true"
                    className={`size-3.5 ${
                      value <= review.rating
                        ? "fill-current text-yellow-500"
                        : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="mt-3 flex-1 text-sm leading-6 break-words text-muted-foreground">
              {review.comment.length > 220
                ? `${review.comment.slice(0, 217)}…`
                : review.comment}
            </p>

            {review.product && (
              <Link
                href={`/products/${encodeURIComponent(review.product._id)}`}
                className="mt-4 inline-flex items-center gap-1.5 border-t pt-3 text-sm font-medium transition-colors hover:text-muted-foreground"
              >
                <span className="truncate">{review.product.title}</span>
                <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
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
