/**
 * Types and fetch helpers for the seller-only APIs:
 *   GET    ${NEXT_PUBLIC_API_URL}/api/seller/dashboard
 *   GET    ${NEXT_PUBLIC_API_URL}/api/seller/sales
 *   GET    ${NEXT_PUBLIC_API_URL}/api/seller/products/mine
 *   GET    ${NEXT_PUBLIC_API_URL}/api/seller/products/:id
 *   POST   ${NEXT_PUBLIC_API_URL}/api/seller/products
 *   PATCH  ${NEXT_PUBLIC_API_URL}/api/seller/products/:id
 *   DELETE ${NEXT_PUBLIC_API_URL}/api/seller/products/:id
 *   POST   ${NEXT_PUBLIC_API_URL}/api/seller/uploads   (multipart `file`)
 *
 * Every request includes Better Auth session cookies (`credentials: "include"`).
 * Cloudinary credentials never reach the browser — uploads go straight to the
 * server, which stores the private asset and returns only its upload record ID.
 */
import { API_URL } from "@/lib/api";
import { isAbortError } from "@/lib/products";

export type SellerProductStatus = "pending" | "approved" | "rejected";

export interface SellerProductFileInfo {
  name: string;
  size: number;
  format: string | null;
  resourceType: string;
}

export interface SellerProduct {
  _id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  /** Optional public thumbnail URL; missing/null renders category art. */
  image?: string | null;
  /** Optional sale price, always strictly below `price`. */
  discountPrice?: number | null;
  /** Optional display file type, e.g. "zip" or "pdf". */
  fileType?: string | null;
  /** Optional human-readable file size, e.g. "12.4 MB". */
  fileSize?: string | null;
  /** Optional public preview gallery (up to 6 URLs). */
  previewImages?: string[];
  tags: string[];
  status: string;
  rejectionReason: string | null;
  totalSales: number;
  grossRevenue: number;
  sellerEarnings: number;
  averageRating: number;
  reviewCount: number;
  file: SellerProductFileInfo | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
}

export interface SellerProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SellerProductsResponse {
  success: true;
  total: number;
  pagination: SellerProductPagination;
  products: SellerProduct[];
}

export interface SellerOverview {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  totalSales: number;
  totalOrders: number;
  grossRevenueCents: number;
  commissionCents: number;
  sellerEarningsCents: number;
  grossRevenue: number;
  commission: number;
  sellerEarnings: number;
  commissionRate: number;
  sellerShareRate: number;
  currency: string;
}

export interface SellerSale {
  orderId: string;
  tranId: string;
  productId: string;
  title: string;
  category: string;
  price: number;
  priceCents: number;
  currency: string;
  gross: number;
  commission: number;
  sellerEarnings: number;
  soldAt: string;
  paymentProvider: string;
}

export interface SellerSalesSummary {
  totalOrders: number;
  totalSales: number;
  grossRevenueCents: number;
  commissionCents: number;
  sellerEarningsCents: number;
  grossRevenue: number;
  commission: number;
  sellerEarnings: number;
  currency: string;
}

export interface SellerDashboardResponse {
  success: true;
  overview: SellerOverview;
  monthlySales: SellerMonthlySales[];
  bestSellingProducts: BestSellingSellerProduct[];
  recentSales: SellerSale[];
}

export interface SellerMonthlySales {
  month: string;
  units: number;
  grossRevenue: number;
  commission: number;
  sellerEarnings: number;
}

export interface BestSellingSellerProduct {
  productId: string;
  title: string;
  category: string;
  units: number;
  sellerEarnings: number;
}

export interface SellerSalesResponse {
  success: true;
  summary: SellerSalesSummary;
  pagination: SellerProductPagination;
  sales: SellerSale[];
}

export interface SellerProductInput {
  title: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  /** Optional public thumbnail URL; `null` clears an existing thumbnail. */
  image?: string | null;
  /**
   * Optional sale price strictly below `price`. On update, `null` clears an
   * existing discount (the server turns it into an explicit $unset).
   */
  discountPrice?: number | null;
  /** Optional display file type; `""` clears it on update. */
  fileType?: string;
  /** Optional human-readable file size; `""` clears it on update. */
  fileSize?: string;
  /** Optional preview gallery; an empty array clears it on update. */
  previewImages?: string[];
}

export interface UploadSellerFileResult {
  uploadId: string;
  fileName: string;
  size: number;
}

export class SellerAuthError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "SellerAuthError";
  }
}

export class SellerForbiddenError extends Error {
  constructor(message = "Only approved seller accounts can access this area.") {
    super(message);
    this.name = "SellerForbiddenError";
  }
}

export class SellerNotFoundError extends Error {
  constructor(message = "Not found.") {
    super(message);
    this.name = "SellerNotFoundError";
  }
}

export class SellerConflictError extends Error {
  constructor(message = "This action conflicts with existing data.") {
    super(message);
    this.name = "SellerConflictError";
  }
}

const NETWORK_ERROR_MESSAGE =
  "Could not reach the PixelMart API. Make sure the server is running and try again.";

function messageFrom(body: Record<string, unknown>, fallback: string): string {
  const msg = body.message;
  return typeof msg === "string" && msg.trim() ? msg.trim() : fallback;
}

async function parseBody(response: Response): Promise<Record<string, unknown>> {
  try {
    const data = await response.json();
    if (typeof data === "object" && data !== null) {
      return data as Record<string, unknown>;
    }
  } catch {
    // Ignore invalid JSON bodies.
  }
  return {};
}

async function requestJson(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
    fallbackError: string;
  }
): Promise<Record<string, unknown>> {
  const { method = "GET", body, signal, fallbackError } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      cache: "no-store",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const message = messageFrom(
      payload,
      `${fallbackError} (status ${response.status}).`
    );
    if (response.status === 401) throw new SellerAuthError(message);
    if (response.status === 403) throw new SellerForbiddenError(message);
    if (response.status === 404) throw new SellerNotFoundError(message);
    if (response.status === 409) throw new SellerConflictError(message);
    throw new Error(message);
  }

  if (payload.success !== true) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function fetchSellerDashboard(
  signal?: AbortSignal
): Promise<SellerDashboardResponse> {
  const payload = await requestJson("/api/seller/dashboard", {
    signal,
    fallbackError: "Could not load your seller dashboard",
  });

  if (
    !isRecord(payload.overview) ||
    !Array.isArray(payload.recentSales) ||
    !Array.isArray(payload.monthlySales) ||
    !Array.isArray(payload.bestSellingProducts)
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload as unknown as SellerDashboardResponse;
}

export interface FetchSellerProductsParams {
  search?: string;
  status?: SellerProductStatus | "";
  page?: number;
  limit?: number;
}

export async function fetchSellerProducts(
  params: FetchSellerProductsParams = {},
  signal?: AbortSignal
): Promise<SellerProductsResponse> {
  const url = new URL(`${API_URL}/api/seller/products/mine`);
  if (params.search) url.searchParams.set("search", params.search);
  if (params.status) url.searchParams.set("status", params.status);
  if (params.page) url.searchParams.set("page", String(params.page));
  if (params.limit) url.searchParams.set("limit", String(params.limit));

  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      cache: "no-store",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const message = messageFrom(
      payload,
      `Could not load your products (status ${response.status}).`
    );
    if (response.status === 401) throw new SellerAuthError(message);
    if (response.status === 403) throw new SellerForbiddenError(message);
    throw new Error(message);
  }

  if (
    payload.success !== true ||
    !Array.isArray(payload.products) ||
    !isRecord(payload.pagination)
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload as unknown as SellerProductsResponse;
}

export interface FetchSellerSalesParams {
  page?: number;
  limit?: number;
}

export async function fetchSellerSales(
  params: FetchSellerSalesParams = {},
  signal?: AbortSignal
): Promise<SellerSalesResponse> {
  const url = new URL(`${API_URL}/api/seller/sales`);
  if (params.page) url.searchParams.set("page", String(params.page));
  if (params.limit) url.searchParams.set("limit", String(params.limit));

  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      cache: "no-store",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const message = messageFrom(
      payload,
      `Could not load your sales (status ${response.status}).`
    );
    if (response.status === 401) throw new SellerAuthError(message);
    if (response.status === 403) throw new SellerForbiddenError(message);
    throw new Error(message);
  }

  if (
    payload.success !== true ||
    !isRecord(payload.summary) ||
    !Array.isArray(payload.sales) ||
    !isRecord(payload.pagination)
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload as unknown as SellerSalesResponse;
}

export async function fetchSellerProduct(
  productId: string,
  signal?: AbortSignal
): Promise<SellerProduct> {
  const payload = await requestJson(
    `/api/seller/products/${encodeURIComponent(productId)}`,
    {
      signal,
      fallbackError: "Could not load this product",
    }
  );

  if (!isRecord(payload.product)) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload.product as unknown as SellerProduct;
}

export async function createSellerProduct(
  input: SellerProductInput & { uploadId: string }
): Promise<{ product: SellerProduct; message: string }> {
  const payload = await requestJson("/api/seller/products", {
    method: "POST",
    body: input,
    fallbackError: "Could not create product",
  });

  if (!isRecord(payload.product)) {
    throw new Error("The server returned an unexpected response.");
  }

  return {
    product: payload.product as unknown as SellerProduct,
    message:
      typeof payload.message === "string"
        ? payload.message
        : "Product submitted for admin approval",
  };
}

export async function updateSellerProduct(
  productId: string,
  input: SellerProductInput
): Promise<{ product: SellerProduct; message: string }> {
  const payload = await requestJson(
    `/api/seller/products/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      body: input,
      fallbackError: "Could not update product",
    }
  );

  if (!isRecord(payload.product)) {
    throw new Error("The server returned an unexpected response.");
  }

  return {
    product: payload.product as unknown as SellerProduct,
    message:
      typeof payload.message === "string"
        ? payload.message
        : "Product updated",
  };
}

export async function deleteSellerProduct(productId: string): Promise<string> {
  const payload = await requestJson(
    `/api/seller/products/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
      fallbackError: "Could not delete product",
    }
  );

  return typeof payload.message === "string"
    ? payload.message
    : "Product deleted successfully";
}

/**
 * Uploads a digital product file to the authenticated seller upload API using
 * XMLHttpRequest so upload progress can be shown. Resolves with the upload
 * record ID that must be passed to POST /api/seller/products as `uploadId`.
 */
export function uploadSellerProductFile(
  file: File,
  options: {
    onProgress?: (percent: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<UploadSellerFileResult> {
  return new Promise((resolve, reject) => {
    if (options.signal?.aborted) {
      reject(new DOMException("Upload aborted", "AbortError"));
      return;
    }

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);

    const cleanup = () => {
      options.signal?.removeEventListener("abort", handleAbort);
      xhr.onload = null;
      xhr.onerror = null;
      xhr.onabort = null;
      xhr.upload.onprogress = null;
    };

    const handleAbort = () => {
      xhr.abort();
    };

    options.signal?.addEventListener("abort", handleAbort, { once: true });

    xhr.open("POST", `${API_URL}/api/seller/uploads`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept", "application/json");

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !options.onProgress) return;
      const percent = Math.max(
        0,
        Math.min(100, Math.round((event.loaded / event.total) * 100))
      );
      options.onProgress(percent);
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error(NETWORK_ERROR_MESSAGE));
    };

    xhr.onabort = () => {
      cleanup();
      reject(new DOMException("Upload aborted", "AbortError"));
    };

    xhr.onload = () => {
      cleanup();

      let body: Record<string, unknown> = {};
      try {
        const parsed = JSON.parse(xhr.responseText);
        if (typeof parsed === "object" && parsed !== null) {
          body = parsed as Record<string, unknown>;
        }
      } catch {
        // Ignore invalid JSON.
      }

      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        body.success === true &&
        typeof body.uploadId === "string" &&
        body.uploadId.trim() !== ""
      ) {
        resolve({
          uploadId: body.uploadId,
          fileName:
            typeof body.fileName === "string" && body.fileName.trim()
              ? body.fileName
              : file.name,
          size: typeof body.size === "number" ? body.size : file.size,
        });
        return;
      }

      const message =
        typeof body.message === "string" && body.message.trim()
          ? body.message.trim()
          : `Upload failed (status ${xhr.status}).`;

      if (xhr.status === 401) {
        reject(new SellerAuthError(message));
        return;
      }
      if (xhr.status === 403) {
        reject(new SellerForbiddenError(message));
        return;
      }
      reject(new Error(message));
    };

    xhr.send(formData);
  });
}
