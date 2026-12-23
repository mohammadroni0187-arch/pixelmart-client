"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/products/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import {
  DashboardErrorPanel,
  DashboardNotice,
} from "@/components/dashboard/dashboard-shell";
import { usePagedList } from "@/hooks/use-paged-list";
import {
  fetchAdminReviews,
  removeReview,
  restoreReview,
  type AdminReview,
} from "@/lib/admin-management";
import { formatCartDate } from "@/lib/cart";

const PAGE_SIZE = 20;
const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

type Feedback = { tone: "success" | "error"; text: string } | null;

/**
 * Admin → Reviews: moderate verified-purchase reviews across the marketplace.
 * Removal is soft-deleted with a required audit reason (recomputes product
 * ratings immediately) and can be restored from the same queue.
 */
export function AdminReviewsView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const parsedRating = ratingFilter ? Number(ratingFilter) : undefined;

  const list = usePagedList<AdminReview>(
    ({ page, signal }) =>
      fetchAdminReviews({
        page,
        limit: PAGE_SIZE,
        search,
        rating: parsedRating,
        signal,
      }),
    { key: `${search}:${ratingFilter}` }
  );

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setSearch(searchInput.trim());
    list.setPage(1);
  };

  const handleRemove = async (
    event: FormEvent<HTMLFormElement>,
    review: AdminReview
  ) => {
    event.preventDefault();
    if (busyId) return;

    const trimmed = reason.trim();
    if (
      trimmed.length < MIN_REASON_LENGTH ||
      trimmed.length > MAX_REASON_LENGTH
    ) {
      setFormError("Moderation reason must be between 5 and 500 characters.");
      return;
    }

    setBusyId(review._id);
    setFormError(null);
    setFeedback(null);
    const toastId = toast.loading(`Removing ${review.userName}'s review…`);
    try {
      const message = await removeReview(review._id, trimmed);
      setRemovingId(null);
      setReason("");
      setFeedback({ tone: "success", text: message });
      toast.success(message, { id: toastId });
      list.retry();
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not remove this review.";
      toast.error(errorMessage, { id: toastId });
      setFormError(errorMessage);
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (review: AdminReview) => {
    if (busyId) return;

    setBusyId(review._id);
    setFeedback(null);
    setFormError(null);
    const toastId = toast.loading("Restoring this review…");
    try {
      const message = await restoreReview(review._id);
      setFeedback({ tone: "success", text: message });
      toast.success(message, { id: toastId });
      list.retry();
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not restore this review.";
      toast.error(errorMessage, { id: toastId });
      setFeedback({
        tone: "error",
        text: errorMessage,
      });
    } finally {
      setBusyId(null);
    }
  };

  if (list.state.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load reviews"
        message={list.state.message}
        onRetry={list.retry}
      />
    );
  }

  if (list.state.status === "loading") {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="rounded-2xl border bg-card p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-8 w-16 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-3 w-28 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-28 w-full animate-pulse rounded-2xl border bg-card"
          />
        ))}
      </div>
    );
  }

  const { rows: reviews, total, totalPages, page } = list.state;
  const removedOnPage = reviews.filter((review) => review.removed).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Reviews found"
          value={total}
          hint="Matching the current filters"
          icon={MessageSquare}
        />
        <DashboardStatCard
          label="On this page"
          value={reviews.length}
          hint={`Page ${page} of ${Math.max(1, totalPages)}`}
          icon={Star}
          accent="primary"
        />
        <DashboardStatCard
          label="Removed"
          value={removedOnPage}
          hint="Moderated on this page"
          icon={Trash2}
          accent="warning"
        />
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4"
        onSubmit={applyFilters}
      >
        <div className="min-w-56 flex-1 space-y-1.5">
          <label htmlFor="admin-review-search" className="text-sm font-medium">
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="admin-review-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Reviewer name or comment"
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-review-rating" className="text-sm font-medium">
            Rating
          </label>
          <select
            id="admin-review-rating"
            value={ratingFilter}
            onChange={(event) => {
              setRatingFilter(event.target.value);
              list.setPage(1);
            }}
            className="h-9 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((stars) => (
              <option key={stars} value={String(stars)}>
                {stars} star{stars === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" size="sm">
          <Search aria-hidden="true" />
          Apply
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={list.retry}
        >
          <RefreshCw aria-hidden="true" />
          Refresh
        </Button>
      </form>

      {feedback && (
        <DashboardNotice tone={feedback.tone}>
          <p>{feedback.text}</p>
        </DashboardNotice>
      )}

      {reviews.length === 0 ? (
        <DashboardEmptyState
          icon={MessageSquare}
          title="No reviews match these filters"
          description="Try a different keyword or rating filter, or wait for verified buyers to share feedback."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setRatingFilter("");
                list.setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => {
            const isRemovingFormOpen = removingId === review._id;
            const isBusy = busyId === review._id;
            const createdLabel = formatCartDate(review.createdAt);
            const reasonId = `admin-review-reason-${review._id}`;

            return (
              <li key={review._id}>
                <article className="rounded-2xl border bg-card p-5 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <UserAvatar
                        name={review.userName}
                        image={review.userImage}
                        decorative
                        className="size-10 text-xs"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">
                            {review.userName}
                          </span>
                          <span
                            className="inline-flex items-center gap-0.5 text-amber-500"
                            aria-label={`${review.rating} out of 5 stars`}
                          >
                            {Array.from({ length: 5 }, (_, index) => (
                              <Star
                                key={index}
                                aria-hidden="true"
                                className={
                                  index < review.rating
                                    ? "size-3.5 fill-current"
                                    : "size-3.5 text-muted-foreground/30"
                                }
                              />
                            ))}
                          </span>
                          {review.removed ? (
                            <Badge
                              variant="outline"
                              className="border-destructive/30 bg-destructive/10 text-destructive"
                            >
                              Removed
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            >
                              Published
                            </Badge>
                          )}
                          {createdLabel && (
                            <span className="text-xs text-muted-foreground">
                              {createdLabel}
                            </span>
                          )}
                        </div>

                        <p className="text-sm leading-6 break-words whitespace-pre-line text-foreground/90">
                          {review.comment}
                        </p>

                        {review.removed && review.removedReason && (
                          <p className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                            Moderation reason: {review.removedReason}
                          </p>
                        )}

                        {review.product && (
                          <Link
                            href={`/products/${encodeURIComponent(review.productId)}`}
                            className="inline-flex items-center gap-2 rounded-lg border bg-muted/30 px-2.5 py-1.5 text-xs transition-colors hover:bg-muted"
                          >
                            <ProductImage
                              variant="compact"
                              image={review.product.image}
                              category="Product"
                              alt=""
                              decorative
                              className="size-6 rounded"
                            />
                            <span className="max-w-xs truncate font-medium">
                              {review.product.title}
                            </span>
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {review.removed ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyId !== null}
                          onClick={() => void handleRestore(review)}
                        >
                          {isBusy ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          ) : (
                            <RotateCcw aria-hidden="true" />
                          )}
                          Restore
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={busyId !== null}
                          aria-expanded={isRemovingFormOpen}
                          onClick={() => {
                            setFormError(null);
                            setFeedback(null);
                            if (isRemovingFormOpen) {
                              setRemovingId(null);
                              setReason("");
                            } else {
                              setRemovingId(review._id);
                              setReason("");
                            }
                          }}
                        >
                          <Trash2 aria-hidden="true" />
                          {isRemovingFormOpen ? "Cancel" : "Remove"}
                        </Button>
                      )}
                    </div>
                  </div>

                  {isRemovingFormOpen && (
                    <form
                      className="mt-4 space-y-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4"
                      onSubmit={(event) => void handleRemove(event, review)}
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor={reasonId}
                          className="text-sm font-medium"
                        >
                          Moderation reason
                        </label>
                        <Textarea
                          id={reasonId}
                          value={reason}
                          onChange={(event) => {
                            setReason(event.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Explain why this review is being removed (5–500 characters)."
                          maxLength={MAX_REASON_LENGTH}
                          disabled={isBusy}
                          required
                        />
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {reason.trim().length}/{MAX_REASON_LENGTH} characters
                        </p>
                      </div>

                      {formError && (
                        <p
                          role="alert"
                          className="rounded-lg border border-destructive/30 bg-background px-3 py-2 text-xs text-destructive"
                        >
                          {formError}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="submit"
                          size="sm"
                          variant="destructive"
                          disabled={isBusy}
                        >
                          {isBusy ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 aria-hidden="true" />
                          )}
                          Confirm removal
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => {
                            setRemovingId(null);
                            setReason("");
                            setFormError(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}
                </article>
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
            disabled={page <= 1}
            onClick={() => list.setPage(page - 1)}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => list.setPage(page + 1)}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}
