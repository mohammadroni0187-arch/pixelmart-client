/**
 * Types and fetch helpers for the seller review API:
 *   GET ${API_URL}/api/seller/reviews?productId=&rating=&page=&limit=
 *
 * Mirrors pixelmart-server/src/modules/seller/reviews.routes.ts. The server
 * resolves the caller's own product ids first and scopes every query by them,
 * so a seller can only ever read reviews on their own products. Sellers may
 * read but never edit or delete a customer review.
 */
import { API_URL } from "@/lib/api";

export interface SellerReviewProduct {
  title: string;
  image: string | null;
}

export interface SellerReview {
  _id: string;
  productId: string;
  userName: string;
  userImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  product: SellerReviewProduct | null;
}

export interface RatingBucket {
  rating: number;
  count: number;
}

export interface SellerReviewsResponse {
  success: boolean;
  pagination: { total: number; page: number; limit: number; totalPages: number };
  ratingDistribution: RatingBucket[];
  reviews: SellerReview[];
}

export class SellerReviewsError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "SellerReviewsError";
    this.status = status;
  }
}

export async function fetchSellerReviews(
  options: {
    page?: number;
    limit?: number;
    productId?: string;
    rating?: number;
    signal?: AbortSignal;
  } = {}
): Promise<SellerReviewsResponse> {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.productId) params.set("productId", options.productId);
  if (options.rating) params.set("rating", String(options.rating));
  const query = params.toString();

  let response: Response;
  try {
    response = await fetch(
      `${API_URL}/api/seller/reviews${query ? `?${query}` : ""}`,
      {
        credentials: "include",
        cache: "no-store",
        signal: options.signal,
        headers: { Accept: "application/json" },
      }
    );
  } catch (cause) {
    if (
      typeof cause === "object" &&
      cause !== null &&
      "name" in cause &&
      (cause as { name?: unknown }).name === "AbortError"
    ) {
      throw cause;
    }
    throw new SellerReviewsError(
      "Couldn't reach PixelMart. Make sure the server is running and try again.",
      0
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new SellerReviewsError(
      "The server returned an unexpected response. Please try again.",
      response.status
    );
  }

  const record =
    typeof payload === "object" && payload !== null
      ? (payload as Record<string, unknown>)
      : null;

  if (!response.ok || record?.success !== true) {
    throw new SellerReviewsError(
      typeof record?.message === "string"
        ? record.message
        : "Failed to load reviews for your products.",
      response.status
    );
  }

  return payload as SellerReviewsResponse;
}
