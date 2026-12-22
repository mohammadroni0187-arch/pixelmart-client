"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import { DashboardErrorPanel } from "@/components/dashboard/dashboard-shell";
import {
  BuyerDashboardError,
  fetchMyReviews,
  type BuyerReview,
} from "@/lib/buyer-dashboard";
import { deleteReview, formatReviewDate } from "@/lib/reviews";

const PAGE_SIZE = 10;

type ReviewsState =
  | { key: string; status: "loading" }
  | { key: string; status: "error"; message: string }
  | {
      key: string;
      status: "ready";
      reviews: BuyerReview[];
      total: number;
      page: number;
      totalPages: number;
    };

/**
 * "My Reviews" view for the buyer dashboard: every review the signed-in
 * buyer has written, newest first, with the product each one belongs to.
 *
 * The list comes from GET /api/buyer/reviews (scoped to the session on the
 * server). Deleting reuses DELETE /api/reviews/:id, which only accepts the
 * owner's own review — the server re-checks ownership on every request.
 */
export function BuyerReviews() {
  const [state, setState] = useState<ReviewsState>({
    key: "",
    status: "loading",
  });
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const activeKey = `${page}:${attempt}`;

  useEffect(() => {
    const key = `${page}:${attempt}`;
    const controller = new AbortController();

    fetchMyReviews({ page, limit: PAGE_SIZE, signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "ready",
          reviews: data.reviews,
          total: data.pagination.total,
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          message:
            error instanceof BuyerDashboardError || error instanceof Error
              ? error.message
              : "Couldn't load your reviews.",
        });
      });

    return () => controller.abort();
  }, [page, attempt]);

  const view: ReviewsState =
    state.key === activeKey ? state : { key: activeKey, status: "loading" };

  const handleDelete = async (review: BuyerReview) => {
    if (busyId !== null) return;
    setBusyId(review._id);
    setActionError(null);
    try {
      await deleteReview(review._id);
      setConfirmingId(null);
      setAttempt((value) => value + 1);
      setPage(1);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Couldn't delete the review."
      );
      setConfirmingId(null);
    } finally {
      setBusyId(null);
    }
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
            <Skeleton key={index} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const { reviews, total, page: currentPage, totalPages } = view;
  // Average of the reviews actually rendered on this page (the dashboard
  // endpoint doesn't return a global average).
  const average =
    reviews.length > 0
      ? Math.round(
          (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10
        ) / 10
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Reviews written"
          value={total}
          hint="Across your purchases"
          icon={MessageSquare}
        />
        <DashboardStatCard
          label="Average rating given"
          value={total > 0 ? average.toFixed(1) : "—"}
          hint={total > 0 ? "Out of 5 stars" : "No reviews yet"}
          icon={Star}
          accent="warning"
        />
        <DashboardStatCard
          label="On this page"
          value={reviews.length}
          hint={`Page ${currentPage} of ${totalPages}`}
          icon={MessageSquare}
          accent="primary"
        />
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <Trash2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {reviews.length === 0 ? (
        <DashboardEmptyState
          icon={MessageSquare}
          title="You haven't reviewed anything yet"
          description="Reviews are open to verified buyers. Purchase a product, then come back and share what you thought of it."
          action={
            <Link
              href="/products"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Explore products
              <ArrowRight aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => {
            const href = `/products/${encodeURIComponent(review.productId)}`;
            const confirming = confirmingId === review._id;
            const busy = busyId === review._id;

            return (
              <li
                key={review._id}
                className="rounded-2xl border bg-card p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {review.product && (
                        <Badge variant="secondary">
                          {review.product.category}
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatReviewDate(review.createdAt)}
                        {review.updatedAt !== review.createdAt && " · edited"}
                      </span>
                    </div>

                    <p className="mt-2 truncate text-sm font-semibold">
                      <Link
                        href={href}
                        className="transition-colors hover:text-muted-foreground"
                      >
                        {review.product?.title ?? "Product"}
                      </Link>
                    </p>

                    <div
                      aria-label={`Rated ${review.rating} out of 5`}
                      className="mt-2 flex gap-0.5"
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

                    <p className="mt-2.5 text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                      {review.comment}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <Link
                      href={href}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className: "gap-1.5",
                      })}
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Edit
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1.5 text-destructive hover:text-destructive"
                      onClick={() =>
                        setConfirmingId(confirming ? null : review._id)
                      }
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>

                {confirming && (
                  <div
                    role="alertdialog"
                    aria-label="Confirm delete"
                    className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5"
                  >
                    <p className="text-sm text-destructive">
                      Delete this review permanently?
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleDelete(review)}
                      >
                        {busy ? "Deleting…" : "Yes, delete"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => setConfirmingId(null)}
                      >
                        Keep it
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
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

      {total > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw aria-hidden="true" className="size-3.5" />
          Editing opens the product page, where your existing review is loaded
          for changes.
        </p>
      )}
    </div>
  );
}
