/**
 * Types and fetch helpers for the review APIs:
 *   GET    ${API_URL}/api/reviews/featured            (public, home page)
 *   GET    ${API_URL}/api/products/:id/reviews        (public, product page)
 *   GET    ${API_URL}/api/reviews/eligibility         (buyer, signed in)
 *   POST   ${API_URL}/api/reviews                     (buyer, signed in)
 *   PATCH  ${API_URL}/api/reviews/:id                 (buyer, own review)
 *   DELETE ${API_URL}/api/reviews/:id                 (buyer, own review)
 *
 * Mirrors pixelmart-server/src/modules/reviews/reviews.routes.ts and
 * pixelmart-server/src/modules/products/products.routes.ts.
 */
import { API_URL } from "@/lib/api";

export interface Review {
  _id: string;
  productId: string;
  userName: string;
  userImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  /** Attached by the product-page listing so a card needs no second fetch. */
  product?: ReviewProduct | null;
}

export interface ReviewProduct {
  _id: string;
  title: string;
  category: string;
  image: string | null;
}

export interface ReviewPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductReviewsResponse {
  success: boolean;
  averageRating: number;
  reviewCount: number;
  pagination: ReviewPagination;
  reviews: Review[];
}

export interface FeaturedReviewsResponse {
  success: boolean;
  averageRating: number;
  reviewCount: number;
  reviews: Review[];
}

export interface ReviewEligibility {
  success: boolean;
  eligible: boolean;
  hasPurchased: boolean;
  isOwnProduct: boolean;
  existingReview: { _id: string; rating: number; comment: string } | null;
  reason: string | null;
}

export interface MutationResult {
  success: boolean;
  message: string;
  review: Review | null;
  productRating?: { averageRating: number; reviewCount: number };
}

export const MIN_RATING = 1;
export const MAX_RATING = 5;
export const MIN_COMMENT_LENGTH = 3;
export const MAX_COMMENT_LENGTH = 1000;

export class ReviewError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ReviewError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      headers: { Accept: "application/json", ...(init?.headers ?? {}) },
      ...init,
    });
  } catch (cause) {
    if (
      typeof cause === "object" &&
      cause !== null &&
      "name" in cause &&
      (cause as { name?: unknown }).name === "AbortError"
    ) {
      throw cause;
    }
    throw new ReviewError(
      "Couldn't reach PixelMart. Make sure the server is running and try again.",
      0
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ReviewError(
      "The server returned an unexpected response. Please try again.",
      response.status
    );
  }

  const record =
    typeof payload === "object" && payload !== null
      ? (payload as Record<string, unknown>)
      : null;

  if (!response.ok || record?.success !== true) {
    throw new ReviewError(
      typeof record?.message === "string"
        ? record.message
        : "Something went wrong with reviews. Please try again.",
      response.status
    );
  }

  return payload as T;
}

/** Public, paginated reviews for one product (newest first). */
export async function fetchProductReviews(
  productId: string,
  options: { page?: number; limit?: number; signal?: AbortSignal } = {}
): Promise<ProductReviewsResponse> {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  return request<ProductReviewsResponse>(
    `/api/products/${encodeURIComponent(productId)}/reviews${
      query ? `?${query}` : ""
    }`,
    { signal: options.signal, cache: "no-store" }
  );
}

/** Public strip of recent reviews for the home page. */
export async function fetchFeaturedReviews(
  limit = 6,
  signal?: AbortSignal
): Promise<FeaturedReviewsResponse> {
  return request<FeaturedReviewsResponse>(
    `/api/reviews/featured?limit=${encodeURIComponent(String(limit))}`,
    { signal, cache: "no-store" }
  );
}

/** Whether the signed-in buyer may review this product yet. */
export async function fetchReviewEligibility(
  productId: string,
  signal?: AbortSignal
): Promise<ReviewEligibility> {
  return request<ReviewEligibility>(
    `/api/reviews/eligibility?productId=${encodeURIComponent(productId)}`,
    { signal, cache: "no-store" }
  );
}

/** Creates a review. Throws `ReviewError` carrying the server's message. */
export async function createReview(input: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<MutationResult> {
  return request<MutationResult>("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

/** Updates the caller's own review. */
export async function updateReview(
  reviewId: string,
  input: { rating: number; comment: string }
): Promise<MutationResult> {
  return request<MutationResult>(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

/** Deletes the caller's own review. */
export async function deleteReview(reviewId: string): Promise<MutationResult> {
  return request<MutationResult>(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: "DELETE",
  });
}

/** Client-side mirror of the server's validation (immediate feedback only). */
export function validateReviewInput(
  rating: number,
  comment: string
): string | null {
  if (!Number.isInteger(rating) || rating < MIN_RATING || rating > MAX_RATING) {
    return `Choose a rating between ${MIN_RATING} and ${MAX_RATING}.`;
  }
  const trimmed = comment.trim();
  if (trimmed.length < MIN_COMMENT_LENGTH) {
    return `Your review must be at least ${MIN_COMMENT_LENGTH} characters.`;
  }
  if (trimmed.length > MAX_COMMENT_LENGTH) {
    return `Your review must be at most ${MAX_COMMENT_LENGTH} characters.`;
  }
  return null;
}

export function formatReviewDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
