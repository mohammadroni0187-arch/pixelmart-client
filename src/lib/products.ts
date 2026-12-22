/**
 * Types and fetch helper for the public products endpoint:
 *   GET ${NEXT_PUBLIC_API_URL}/api/products
 *
 * The shapes below mirror pixelmart-server/src/modules/products/products.routes.ts
 * (only approved products are returned; `fileId` and `reviewedBy` are projected out).
 */
import { API_URL } from "@/lib/api";

export interface Product {
  _id: string;
  sellerId: string;
  title: string;
  /** One-line summary shown on cards and meta descriptions. */
  shortDescription?: string | null;
  description: string;
  /** Price in USD (the API always stores `currency: "USD"`). */
  price: number;
  /** Optional sale price, strictly lower than `price` when present. */
  discountPrice?: number | null;
  currency: string;
  category: string;
  /** Optional public thumbnail URL. Missing/null falls back to category art. */
  image?: string | null;
  /** Optional gallery of public preview screenshots. */
  previewImages?: string[];
  /** Digital asset type, e.g. "zip", "pdf", "fig". */
  fileType?: string | null;
  /** Human-readable size, e.g. "4.2 MB". */
  fileSize?: string | null;
  tags: string[];
  status: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  /** Public seller info joined by the API (never the seller's email). */
  seller?: SellerInfo | null;
  createdAt: string;
  updatedAt: string;
}

/** Public seller fields attached to product responses. */
export interface SellerInfo {
  id: string;
  name: string;
  image: string | null;
  verified: boolean;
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

export interface ProductResponse {
  success: boolean;
  product: Product;
}

export class ProductNotFoundError extends Error {
  constructor(message = "Product not found.") {
    super(message);
    this.name = "ProductNotFoundError";
  }
}

/** Server-side sort options exposed by GET /api/products (`sort` param). */
export type ProductSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "best_selling";

export const DEFAULT_PRODUCT_SORT: ProductSort = "newest";

export const PRODUCT_SORT_OPTIONS: ReadonlyArray<{
  value: ProductSort;
  label: string;
}> = [
  { value: "newest", label: "Recently added" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "best_selling", label: "Best selling" },
];

/** Asset types a seller may declare — mirrors the server's FILE_TYPES. */
export const FILE_TYPES = [
  "zip",
  "pdf",
  "png",
  "jpg",
  "webp",
  "fig",
  "sketch",
  "ai",
  "psd",
  "mp4",
  "other",
] as const;

export type FileType = (typeof FILE_TYPES)[number];

export function isFileType(value: string): value is FileType {
  return (FILE_TYPES as readonly string[]).includes(value);
}

export function isProductSort(value: string | null): value is ProductSort {
  return PRODUCT_SORT_OPTIONS.some((option) => option.value === value);
}

export interface FetchProductsParams {
  /** Matches title, description and tags (case-insensitive regex on the server). */
  search?: string;
  /** Exact category match on the server. */
  category?: string;
  /** Inclusive lower bound on `price` (USD, 0–10000). */
  minPrice?: number;
  /** Inclusive upper bound on `price` (USD, 0–10000). */
  maxPrice?: number;
  /** Minimum average rating, 1–5 (server validates the range). */
  minRating?: number;
  /** Exact asset type match, e.g. "pdf" or "fig". */
  fileType?: FileType;
  /** When true, only products with a live discount are returned. */
  onSale?: boolean;
  /** Server-side sorting; defaults to "newest". */
  sort?: ProductSort;
  page?: number;
  /** Server clamps this to 1–20 (default 12). */
  limit?: number;
}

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
  if (typeof params.minPrice === "number") {
    url.searchParams.set("minPrice", String(params.minPrice));
  }
  if (typeof params.maxPrice === "number") {
    url.searchParams.set("maxPrice", String(params.maxPrice));
  }
  if (typeof params.minRating === "number") {
    url.searchParams.set("minRating", String(params.minRating));
  }
  if (params.fileType) url.searchParams.set("fileType", params.fileType);
  if (params.onSale !== undefined) {
    url.searchParams.set("onSale", String(params.onSale));
  }
  if (params.sort) url.searchParams.set("sort", params.sort);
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

export async function fetchProductById(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  const trimmedId = id.trim();
  if (!trimmedId) {
    throw new ProductNotFoundError();
  }

  let response: Response;
  try {
    response = await fetch(
      `${API_URL}/api/products/${encodeURIComponent(trimmedId)}`,
      {
        signal,
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (response.status === 404) {
    throw new ProductNotFoundError();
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
    record.success !== true ||
    typeof record.product !== "object" ||
    record.product === null
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  const product = record.product as Record<string, unknown>;
  if (
    typeof product._id !== "string" ||
    typeof product.title !== "string" ||
    typeof product.price !== "number"
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return product as unknown as Product;
}
