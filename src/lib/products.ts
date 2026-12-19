/**
 * Types and fetch helper for the public products endpoint:
 *   GET ${NEXT_PUBLIC_API_URL}/api/products
 *
 * The shapes below mirror pixelmart-server/src/modules/products/products.routes.ts
 * (only approved products are returned; `fileId` and `reviewedBy` are projected out).
 */

export interface Product {
  _id: string;
  sellerId: string;
  title: string;
  description: string;
  /** Price in USD (the API always stores `currency: "USD"`). */
  price: number;
  currency: string;
  category: string;
  tags: string[];
  status: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductsResponse {
  success: boolean;
  pagination: ProductsPagination;
  products: Product[];
}

export interface FetchProductsParams {
  /** Matches title, description and tags (case-insensitive regex on the server). */
  search?: string;
  /** Exact category match on the server. */
  category?: string;
  page?: number;
  /** Server clamps this to 1–20 (default 12). */
  limit?: number;
}

const DEFAULT_API_URL = "http://localhost:5000";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL
).replace(/\/+$/, "");

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

export async function fetchProducts(
  params: FetchProductsParams = {},
  signal?: AbortSignal
): Promise<ProductsResponse> {
  const url = new URL(`${API_URL}/api/products`);

  if (params.search) url.searchParams.set("search", params.search);
  if (params.category) url.searchParams.set("category", params.category);
  if (params.page) url.searchParams.set("page", String(params.page));
  if (params.limit) url.searchParams.set("limit", String(params.limit));

  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    throw new Error(
      `The server responded with status ${response.status}. Please try again.`
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an unexpected response.");
  }

  if (typeof payload !== "object" || payload === null) {
    throw new Error("The server returned an unexpected response.");
  }

  const record = payload as Record<string, unknown>;
  if (
    !Array.isArray(record.products) ||
    typeof record.pagination !== "object" ||
    record.pagination === null
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload as ProductsResponse;
}
