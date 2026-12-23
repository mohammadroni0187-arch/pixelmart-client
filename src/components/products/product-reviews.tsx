"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquare,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { authClient } from "@/lib/auth-client";
import {
  createReview,
  deleteReview,
  fetchProductReviews,
  fetchReviewEligibility,
  formatReviewDate,
  MAX_COMMENT_LENGTH,
  MIN_COMMENT_LENGTH,
  ReviewError,
  updateReview,
  validateReviewInput,
  type Review,
  type ReviewEligibility,
} from "@/lib/reviews";

const PAGE_SIZE = 5;

type EligibilityState =
  | { key: string; status: "pending" }
  | { key: string; status: "error" }
  | { key: string; status: "ready"; value: ReviewEligibility };

type ReviewsState =
  | { key: string; status: "loading" }
  | { key: string; status: "error"; message: string }
  | {
      key: string;
      status: "ready";
      reviews: Review[];
      averageRating: number;
      reviewCount: number;
      totalPages: number;
      page: number;
      total: number;
    };

/**
 * Review list + write/edit form for a product page.
 *
 * Reading is public (no session required). Writing is gated by the server:
 * `/api/reviews/eligibility` reports whether the signed-in buyer actually
 * purchased the product, so the form only appears when a submission can
 * succeed — and the POST is re-validated server-side regardless.
 *
 * State is keyed on `${productId}:${page}:${attempt}`: whenever the key
 * changes, the previous payload no longer matches and the UI shows the
 * loading frame while the effect refetches. That keeps every `setState` call
 * inside an async callback (never synchronously in an effect body).
 */
export function ProductReviews({ productId }: { productId: string }) {
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;
  const userId = user?.id ?? null;
  const userRole = user?.role ?? null;

  const [state, setState] = useState<ReviewsState>({
    key: "",
    status: "loading",
  });
  const [eligibilityState, setEligibilityState] =
    useState<EligibilityState | null>(null);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const activeKey = `${productId}:${page}:${attempt}`;
  const eligibilityKey = userId ? `${userId}:${productId}:${attempt}` : "";

  // --- Review list --------------------------------------------------------
  useEffect(() => {
    const key = `${productId}:${page}:${attempt}`;
    const controller = new AbortController();

    fetchProductReviews(productId, {
      page,
      limit: PAGE_SIZE,
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "ready",
          reviews: data.reviews,
          averageRating: data.averageRating,
          reviewCount: data.reviewCount,
          totalPages: data.pagination.totalPages,
          page: data.pagination.page,
          total: data.pagination.total,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Couldn't load reviews right now.",
        });
      });

    return () => controller.abort();
  }, [productId, page, attempt]);

  // --- Eligibility (signed-in buyers only) --------------------------------
  useEffect(() => {
    if (!userId || userRole !== "buyer") return;

    const key = `${userId}:${productId}:${attempt}`;
    const controller = new AbortController();

    fetchReviewEligibility(productId, controller.signal)
      .then((value) => {
        if (controller.signal.aborted) return;
        setEligibilityState({ key, status: "ready", value });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setEligibilityState({ key, status: "error" });
      });

    return () => controller.abort();
    // `attempt` bumps after every write so eligibility (and therefore the
    // "You" badge + edit/delete controls) reflects the server's answer.
  }, [userId, userRole, productId, attempt]);

  // Payloads whose key no longer matches the active request are treated as
  // still loading — that is what makes refetches show the skeleton.
  const view: ReviewsState =
    state.key === activeKey ? state : { key: activeKey, status: "loading" };
  const eligibility =
    eligibilityState && eligibilityState.key === eligibilityKey
      ? eligibilityState
      : null;

  const loading = view.status === "loading";
  const ready = view.status === "ready";
  const reviews = ready ? view.reviews : [];
  const averageRating = ready ? view.averageRating : 0;
  const reviewCount = ready ? view.reviewCount : 0;
  const totalPages = ready ? view.totalPages : 0;
  const currentPage = ready ? view.page : page;
  const errorMessage = view.status === "error" ? view.message : null;

  const existing =
    eligibility?.status === "ready" ? eligibility.value.existingReview : null;

  const refreshAfterWrite = () => {
    setFormSuccess("Thanks — your review is now live.");
    setFormError(null);
    setEditing(false);
    setComment("");
    setRating(5);
    setPage(1);
    setAttempt((value) => value + 1);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const validationError = validateReviewInput(rating, comment);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading(editing ? "Updating your review..." : "Submitting your review...");
    try {
      if (editing && existing) {
        await updateReview(existing._id, { rating, comment: comment.trim() });
      } else {
        await createReview({ productId, rating, comment: comment.trim() });
      }
      refreshAfterWrite();
      toast.success(editing ? "Review updated successfully." : "Review submitted successfully.", {
        id: toastId,
      });
    } catch (error) {
      const message =
        error instanceof ReviewError || error instanceof Error
          ? error.message
          : "Couldn't save your review. Please try again.";
      setFormError(message);
      toast.error(message, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!existing) return;
    setFormError(null);
    setSubmitting(true);
    const toastId = toast.loading("Deleting your review...");
    try {
      await deleteReview(existing._id);
      setFormSuccess("Your review was deleted.");
      setConfirmingDelete(false);
      setComment("");
      setRating(5);
      setEditing(false);
      setPage(1);
      setAttempt((value) => value + 1);
      toast.success("Review deleted successfully.", { id: toastId });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn't delete your review.";
      setFormError(message);
      toast.error(message, { id: toastId });
      setConfirmingDelete(false);
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = () => {
    if (!existing) return;
    setRating(existing.rating);
    setComment(existing.comment);
    setEditing(true);
    setFormError(null);
    setFormSuccess(null);
  };

  const showForm =
    user?.role === "buyer" &&
    (editing || (eligibility?.status === "ready" && eligibility.value.eligible && !existing));

  return (
    <section
      aria-labelledby="reviews-heading"
      className="rounded-2xl border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="reviews-heading"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <MessageSquare aria-hidden="true" className="size-5 text-muted-foreground" />
          Customer reviews
        </h2>

        {ready && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Star
              aria-hidden="true"
              className="size-4 fill-current text-yellow-500"
            />
            <span className="font-medium text-foreground">
              {averageRating.toFixed(1)}
            </span>
            <span>
              · {reviewCount} review{reviewCount === 1 ? "" : "s"}
            </span>
          </div>
        )}
      </div>

      {/* Write / edit form --------------------------------------------- */}
      {formSuccess && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <Star aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{formSuccess}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 rounded-xl border bg-muted/25 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">
              {editing ? "Edit your review" : "Write a review"}
            </h3>
            {editing && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditing(false);
                  setFormError(null);
                }}
              >
                Cancel
              </Button>
            )}
          </div>

          {!editing &&
            eligibility?.status === "ready" &&
            !eligibility.value.eligible &&
            eligibility.value.reason && (
              <p className="mt-2 text-xs text-muted-foreground">
                {eligibility.value.reason}
              </p>
            )}

          <div className="mt-4 flex items-center gap-2">
            <span className="text-sm font-medium">Your rating</span>
            <div role="radiogroup" aria-label="Rating" className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  onClick={() => setRating(value)}
                  className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <Star
                    aria-hidden="true"
                    className={`size-5 ${
                      value <= rating
                        ? "fill-current text-yellow-500"
                        : "text-muted-foreground/40"
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-sm tabular-nums text-muted-foreground">
              {rating}/5
            </span>
          </div>

          <div className="mt-3">
            <Textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="What did you like (or not) about this product?"
              rows={4}
              maxLength={MAX_COMMENT_LENGTH}
              aria-label="Your review"
              required
            />
            <p className="mt-1 text-xs text-muted-foreground">
              {comment.trim().length}/{MAX_COMMENT_LENGTH} characters (minimum{" "}
              {MIN_COMMENT_LENGTH})
            </p>
          </div>

          {formError && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {formError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Saving…
                </>
              ) : editing ? (
                "Update review"
              ) : (
                "Submit review"
              )}
            </Button>

            {editing && existing && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={submitting}
                onClick={handleDelete}
              >
                <Trash2 aria-hidden="true" />
                Delete review
              </Button>
            )}
          </div>
        </form>
      )}

      {/* Signed-out prompt ------------------------------------------------ */}
      {!user && (
        <p className="mt-4 text-sm text-muted-foreground">
          Bought this product?{" "}
          <Link
            href={`/login?redirect=${encodeURIComponent(`/products/${productId}`)}`}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </Link>{" "}
          to leave a review.
        </p>
      )}

      {user && user.role !== "buyer" && !existing && (
        <p className="mt-4 text-sm text-muted-foreground">
          Only verified buyers can review products.
        </p>
      )}

      {/* Review list ------------------------------------------------------ */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div aria-busy="true" className="space-y-3">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : errorMessage ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
            <p className="text-sm text-destructive">{errorMessage}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAttempt((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border bg-muted/20 px-4 py-10 text-center">
            <MessageSquare aria-hidden="true" className="size-6 text-muted-foreground" />
            <p className="text-sm font-medium">No reviews yet</p>
            <p className="text-sm text-muted-foreground">
              Be the first to share what you think once you&apos;ve purchased
              this product.
            </p>
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {reviews.map((review) => {
                const isMine = existing?._id === review._id;
                return (
                  <li
                    key={review._id}
                    className="rounded-xl border bg-background p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={review.userName}
                          image={review.userImage}
                          decorative
                          className="size-9 text-sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {review.userName}
                            {isMine && (
                              <span className="ml-2 rounded-full border bg-muted/40 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-muted-foreground uppercase">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatReviewDate(review.createdAt)}
                          </p>
                        </div>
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

                    <p className="mt-3 text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                      {review.comment}
                    </p>

                    {isMine && !editing && (
                      <div className="mt-3 flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={startEditing}
                        >
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmingDelete(true)}
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
                        </Button>
                      </div>
                    )}

                    {isMine && confirmingDelete && !editing && (
                      <div
                        role="alertdialog"
                        aria-label="Confirm delete"
                        className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3"
                      >
                        <p className="text-sm text-destructive">
                          Delete this review permanently?
                        </p>
                        <div className="mt-2 flex gap-2">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={submitting}
                            onClick={handleDelete}
                          >
                            {submitting ? "Deleting…" : "Yes, delete"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={submitting}
                            onClick={() => setConfirmingDelete(false)}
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

            {totalPages > 1 && (
              <nav
                aria-label="Review pagination"
                className="flex items-center justify-between gap-4 pt-1"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1 || loading}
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
                  disabled={currentPage >= totalPages || loading}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" />
                </Button>
              </nav>
            )}
          </>
        )}
      </div>

      {/* Status prompt when the write form is not shown ------------------- */}
      {user?.role === "buyer" && !existing && !showForm && (
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <UserRound aria-hidden="true" className="size-4" />
          {eligibility === null || eligibility.status === "pending"
            ? "Checking whether you can review this product…"
            : eligibility.status === "error"
              ? "We couldn't verify your purchase status right now — you can still read reviews."
              : (eligibility.value.reason ??
                "Reviews are open to verified buyers only.")}
        </p>
      )}
    </section>
  );
}
