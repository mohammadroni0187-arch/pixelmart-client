/**
 * Types and fetch helpers for the buyer dashboard endpoints:
 *   GET ${API_URL}/api/buyer/dashboard
 *   GET ${API_URL}/api/buyer/reviews?page=&limit=
 *
 * Mirrors pixelmart-server/src/modules/buyer/buyer.routes.ts. Every request
 * carries the Better Auth session cookie, and the server scopes every
 * aggregation to the session identity — one buyer can never read another
 * buyer's statistics or reviews.
 */
import { API_URL } from "@/lib/api";

export interface BuyerDashboardOverview {
  totalPurchases: number;
  totalOrders: number;
  totalSpentCents: number;
  totalSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  averageRatingGiven: number;
  cartItems: number;
  currency: string;
}

export interface BuyerRecentPurchase {
  _id: string;
  tranId: string;
  totalAmount: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  itemCount: number;
  titles: string[];
  createdAt: string;
}

export interface BuyerDashboardResponse {
  success: boolean;
  overview: BuyerDashboardOverview;
  recentPurchases: BuyerRecentPurchase[];
}

export interface BuyerReviewProduct {
  title: string;
  category: string;
  image: string | null;
  averageRating: number;
  reviewCount: number;
}

export interface BuyerReview {
  _id: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  product: BuyerReviewProduct | null;
}

export interface BuyerReviewsResponse {
  success: boolean;
  pagination: { total: number; page: number; limit: number; totalPages: number };
  reviews: BuyerReview[];
}

export class BuyerDashboardError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BuyerDashboardError";
    this.status = status;
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      cache: "no-store",
      signal,
      headers: { Accept: "application/json" },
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
    throw new BuyerDashboardError(
      "Couldn't reach PixelMart. Make sure the server is running and try again.",
      0
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new BuyerDashboardError(
      "The server returned an unexpected response. Please try again.",
      response.status
    );
  }

  const record =
    typeof payload === "object" && payload !== null
      ? (payload as Record<string, unknown>)
      : null;

  if (!response.ok || record?.success !== true) {
    throw new BuyerDashboardError(
      typeof record?.message === "string"
        ? record.message
        : "Failed to load your dashboard.",
      response.status
    );
  }

  return payload as T;
}

/** GET /api/buyer/dashboard — aggregation over the caller's own records. */
export function fetchBuyerDashboard(
  signal?: AbortSignal
): Promise<BuyerDashboardResponse> {
  return get<BuyerDashboardResponse>("/api/buyer/dashboard", signal);
}

/** GET /api/buyer/reviews — the caller's own reviews, newest first. */
export function fetchMyReviews(
  options: { page?: number; limit?: number; signal?: AbortSignal } = {}
): Promise<BuyerReviewsResponse> {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  return get<BuyerReviewsResponse>(
    `/api/buyer/reviews${query ? `?${query}` : ""}`,
    options.signal
  );
}
