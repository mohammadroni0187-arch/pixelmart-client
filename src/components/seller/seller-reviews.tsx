"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  RefreshCw,
  Star,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import { DashboardErrorPanel } from "@/components/dashboard/dashboard-shell";
import {
  fetchSellerReviews,
  SellerReviewsError,
  type RatingBucket,
  type SellerReview,
} from "@/lib/seller-reviews";

const PAGE_SIZE = 10;

type ReviewsState =
  | { key: string; status: "loading" }
  | { key: string; status: "error"; message: string }
  | {
      key: string;
      status: "ready";
      reviews: SellerReview[];
      total: number;
      page: number;
      totalPages: number;
      distribution: RatingBucket[];
    };

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * Customer reviews across the seller's own products, with a rating filter and
 * pagination. Read-only by design: the API lets sellers triage feedback but
 * never alter it — only the author or an admin can edit or remove a review.
 */
export function SellerReviews() {
  const [state, setState] = useState<ReviewsState>({
    key: "",
    status: "loading",
  });
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  const activeKey = `${page}:${rating ?? ""}:${attempt}`;

  useEffect(() => {
    const key = `${page}:${rating ?? ""}:${attempt}`;
    const controller = new AbortController();

    fetchSellerReviews({
      page,
      limit: PAGE_SIZE,
      rating: rating ?? undefined,
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "ready",
          reviews: data.reviews,
          total: data.pagination.total,
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
          distribution: data.ratingDistribution,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          message:
            error instanceof SellerReviewsError || error instanceof Error
              ? error.message
              : "Couldn't load reviews for your products.",
        });
      });

    return () => controller.abort();
  }, [page, rating, attempt]);

  const view: ReviewsState =
    state.key === activeKey ? state : { key: activeKey, status: "loading" };

  const selectRating = (value: number | null) => {
    setRating(value);
    setPage(1);
  };

  if (view.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load your reviews"
        message={view.message}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  if (view.status === "loading") {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="rounded-2xl border bg-card p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-4 h-8 w-16" />
              <Skeleton className="mt-3 h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const { reviews, total, page: currentPage, totalPages, distribution } = view;

  const distributionByRating = new Map(
    distribution.map((row) => [row.rating, row.count])
  );
  const totalWithRatings = distribution.reduce((sum, row) => sum + row.count, 0);
  const average =
    totalWithRatings > 0
      ? Math.round(
          (distribution.reduce((sum, row) => sum + row.rating * row.count, 0) /
            totalWithRatings) *
            10
        ) / 10
      : 0;
  const fiveStar = distributionByRating.get(5) ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Customer reviews"
          value={total}
          hint="On your products"
          icon={MessageSquare}
        />
        <DashboardStatCard
          label="Average rating"
          value={totalWithRatings > 0 ? average.toFixed(1) : "—"}
          hint={totalWithRatings > 0 ? "Out of 5 stars" : "No ratings yet"}
          icon={Star}
          accent="warning"
        />
        <DashboardStatCard
          label="5-star reviews"
          value={fiveStar}
          hint={
            totalWithRatings > 0
              ? `${Math.round((fiveStar / totalWithRatings) * 100)}% of ratings`
              : "No ratings yet"
          }
          icon={Star}
          accent="success"
        />
      </div>

      {/* Rating filter chips — counts come from the server distribution. */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium text-muted-foreground">
          Filter
        </span>
        <Button
          type="button"
          variant={rating === null ? "default" : "outline"}
          size="sm"
          aria-pressed={rating === null}
          onClick={() => selectRating(null)}
        >
          All ratings
        </Button>
        {[5, 4, 3, 2, 1].map((value) => (
          <Button
            key={value}
            type="button"
            variant={rating === value ? "default" : "outline"}
            size="sm"
            aria-pressed={rating === value}
            className="gap-1"
            onClick={() => selectRating(value)}
          >
            <Star aria-hidden="true" className="size-3.5" />
            {value}
            <span className="tabular-nums text-muted-foreground">
              ({distributionByRating.get(value) ?? 0})
            </span>
          </Button>
        ))}
      </div>

      {reviews.length === 0 ? (
        <DashboardEmptyState
          icon={MessageSquare}
          title={
            rating === null
              ? "No reviews on your products yet"
              : `No ${rating}-star reviews`
          }
          description={
            rating === null
              ? "Once buyers purchase and review your products, their feedback appears here."
              : "Try a different rating filter to see the rest of your feedback."
          }
          action={
            rating !== null ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => selectRating(null)}
              >
                Show all ratings
              </Button>
            ) : (
              <Link
                href="/seller/products"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Manage products
              </Link>
            )
          }
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li
              key={review._id}
              className="rounded-2xl border bg-card p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar
                    name={review.userName}
                    image={review.userImage}
                    decorative
                    className="size-10 text-sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {review.userName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>

                <div
                  aria-label={`Rated ${review.rating} out of 5`}
                  className="flex gap-0.5"
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star
                      key={value}
                      aria-hidden="true"
                      className={`size-4 ${
                        value <= review.rating
                          ? "fill-current text-yellow-500"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="mt-3 text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                {review.comment}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Badge variant="secondary">Product</Badge>
                  <span className="truncate text-sm font-medium">
                    {review.product?.title ?? "Untitled product"}
                  </span>
                </div>
                <Link
                  href={`/products/${encodeURIComponent(review.productId)}`}
                  className={buttonVariants({
                    variant: "ghost",
                    size: "xs",
                    className: "gap-1",
                  })}
                >
                  View listing
                  <ChevronRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Review pagination"
          className="flex items-center justify-between gap-4"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <RefreshCw aria-hidden="true" className="size-3.5" />
        Reviews are read-only here — only the buyer who wrote one, or an
        administrator, can edit or remove it.
      </p>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <UserRound aria-hidden="true" className="size-3.5" />
        Feedback from verified purchases only.
      </p>
    </div>
  );
}
