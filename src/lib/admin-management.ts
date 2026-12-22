/**
 * Types and fetch helpers for the newer admin management endpoints:
 *   GET   ${API_URL}/api/admin/users          (+ role/block/unblock PATCH)
 *   GET   ${API_URL}/api/admin/orders
 *   GET   ${API_URL}/api/admin/payments
 *   GET   ${API_URL}/api/admin/reviews        (+ remove/restore PATCH)
 *   GET   ${API_URL}/api/admin/stats
 *
 * Mirrors pixelmart-server/src/modules/admin/*.routes.ts. Every request sends
 * the Better Auth session cookies and the server requires the admin role on
 * all of them; responses never contain credential, session or gateway-secret
 * fields. 401/403 are surfaced as the shared AdminAuthError/AdminForbiddenError
 * so the views can react exactly like the pending-products and seller-
 * application views already do.
 */
import { API_URL } from "@/lib/api";
import { AdminAuthError, AdminForbiddenError } from "@/lib/admin";
import { isAbortError } from "@/lib/products";
import type { OrderStatus } from "@/lib/orders";

export type AdminRole = "admin" | "seller" | "buyer";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  role: AdminRole;
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface AdminOrderItem {
  productId: string;
  title: string;
  category: string;
  price: number;
  sellerId: string;
}

export interface AdminOrder {
  _id: string;
  tranId: string;
  buyer: { name: string; email: string };
  items: AdminOrderItem[];
  currency: string;
  totalAmount: number;
  totalCents: number;
  orderStatus: OrderStatus;
  paymentStatus: OrderStatus;
  paymentProvider: string | null;
  validatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPayment {
  transactionId: string;
  orderId: string;
  tranId: string;
  buyer: { name: string; email: string };
  gateway: string;
  amount: number;
  currency: string;
  paymentStatus: OrderStatus;
  validatedAt: string | null;
  method: string | null;
  riskLevel: string | null;
  createdAt: string;
}

export interface AdminReview {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  userImage: string | null;
  rating: number;
  comment: string;
  removed: boolean;
  removedReason: string | null;
  createdAt: string;
  updatedAt: string;
  product: { title: string; sellerId: string; image: string | null } | null;
}

export interface AdminStatsOverview {
  totalUsers: number;
  totalAdmins: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingApprovals: number;
  approvedProducts: number;
  rejectedProducts: number;
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  verifiedGrossRevenueCents: number;
  verifiedGrossRevenue: number;
  totalReviews: number;
  removedReviews: number;
  averageRating: number;
  commissionCents: number;
  commission: number;
  sellerEarningsCents: number;
  sellerEarnings: number;
  currency: string;
}

export interface AdminStatsCharts {
  months: string[];
  monthlyRevenueCents: Record<string, number>;
  monthlyOrders: Record<string, number>;
  monthlyRegistrations: Record<string, number>;
  categoryDistribution: { category: string; count: number }[];
  roleDistribution: { role: string; count: number }[];
  productStatusDistribution: { status: string; count: number }[];
}

export interface AdminStatsResponse {
  success: boolean;
  overview: AdminStatsOverview;
  charts: AdminStatsCharts;
}

export interface AdminPage<T> {
  pagination: { total: number; page: number; limit: number; totalPages: number };
  rows: T[];
}

export interface AdminListOptions {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
  rating?: number;
  signal?: AbortSignal;
}

async function parseErrorBody(
  response: Response
): Promise<Record<string, unknown>> {
  try {
    const data = await response.json();
    if (typeof data === "object" && data !== null) {
      return data as Record<string, unknown>;
    }
  } catch {
    // Ignore invalid JSON error bodies.
  }
  return {};
}

async function adminRequest<T>(
  path: string,
  options: {
    method?: "GET" | "PATCH";
    body?: unknown;
    signal?: AbortSignal;
    fallback: string;
  }
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  let body: string | undefined;

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      signal: options.signal,
      body,
      cache: "no-store",
      credentials: "include",
      headers,
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    const errorBody = await parseErrorBody(response);
    const rawMessage = errorBody.message;
    const message =
      typeof rawMessage === "string" && rawMessage.trim()
        ? rawMessage.trim()
        : `${options.fallback} (status ${response.status}).`;

    if (response.status === 401) throw new AdminAuthError(message);
    if (response.status === 403) throw new AdminForbiddenError(message);
    throw new Error(message);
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

  return payload as T;
}

function buildQuery(options: AdminListOptions): string {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.search) params.set("search", options.search);
  if (options.role) params.set("role", options.role);
  if (options.status) params.set("status", options.status);
  if (options.rating) params.set("rating", String(options.rating));
  return params.toString();
}

/**
 * Fetches one page of a list endpoint and normalises it into `rows`, since
 * the server names the array after the resource (`users`, `orders`, …).
 */
async function fetchPage<T>(
  path: string,
  key: "users" | "orders" | "payments" | "reviews",
  options: AdminListOptions,
  fallback: string
): Promise<AdminPage<T>> {
  const query = buildQuery(options);
  const payload = await adminRequest<
    Record<string, unknown> & {
      pagination?: AdminPage<T>["pagination"];
    }
  >(`${path}${query ? `?${query}` : ""}`, {
    signal: options.signal,
    fallback,
  });

  const rows = payload[key];
  if (!Array.isArray(rows)) {
    throw new Error("The server returned an unexpected response.");
  }

  const total = payload.pagination?.total ?? rows.length;
  const page = payload.pagination?.page ?? options.page ?? 1;
  const limit = payload.pagination?.limit ?? options.limit ?? rows.length;
  const totalPages =
    payload.pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  return { pagination: { total, page, limit, totalPages }, rows: rows as T[] };
}

// --- Users ----------------------------------------------------------------

export function fetchAdminUsers(
  options: AdminListOptions = {}
): Promise<AdminPage<AdminUser>> {
  return fetchPage<AdminUser>(
    "/api/admin/users",
    "users",
    options,
    "Could not load users"
  );
}

export async function setUserRole(
  userId: string,
  role: AdminRole
): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/users/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      body: { role },
      fallback: "Could not change this user's role",
    }
  );
  return actionMessage(payload, "Role updated");
}

export async function blockUser(userId: string): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/users/${encodeURIComponent(userId)}/block`,
    {
      method: "PATCH",
      body: {},
      fallback: "Could not block this user",
    }
  );
  return actionMessage(payload, "User blocked");
}

export async function unblockUser(userId: string): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/users/${encodeURIComponent(userId)}/unblock`,
    {
      method: "PATCH",
      body: {},
      fallback: "Could not unblock this user",
    }
  );
  return actionMessage(payload, "User unblocked");
}

// --- Orders ---------------------------------------------------------------

export function fetchAdminOrders(
  options: AdminListOptions = {}
): Promise<AdminPage<AdminOrder>> {
  return fetchPage<AdminOrder>(
    "/api/admin/orders",
    "orders",
    options,
    "Could not load orders"
  );
}

// --- Payments -------------------------------------------------------------

export function fetchAdminPayments(
  options: AdminListOptions = {}
): Promise<AdminPage<AdminPayment>> {
  return fetchPage<AdminPayment>(
    "/api/admin/payments",
    "payments",
    options,
    "Could not load payments"
  );
}

// --- Reviews --------------------------------------------------------------

export function fetchAdminReviews(
  options: AdminListOptions = {}
): Promise<AdminPage<AdminReview>> {
  return fetchPage<AdminReview>(
    "/api/admin/reviews",
    "reviews",
    options,
    "Could not load reviews"
  );
}

export async function removeReview(
  reviewId: string,
  reason: string
): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/reviews/${encodeURIComponent(reviewId)}/remove`,
    {
      method: "PATCH",
      body: { reason },
      fallback: "Could not remove this review",
    }
  );
  return actionMessage(payload, "Review removed");
}

export async function restoreReview(reviewId: string): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/reviews/${encodeURIComponent(reviewId)}/restore`,
    {
      method: "PATCH",
      body: {},
      fallback: "Could not restore this review",
    }
  );
  return actionMessage(payload, "Review restored");
}

// --- Stats ----------------------------------------------------------------

export function fetchAdminStats(signal?: AbortSignal): Promise<AdminStatsResponse> {
  return adminRequest<AdminStatsResponse>("/api/admin/stats", {
    signal,
    fallback: "Could not load platform statistics",
  });
}

function actionMessage(
  payload: { success?: boolean; message?: string },
  fallback: string
): string {
  if (payload.success !== true) {
    throw new Error("The server returned an unexpected response.");
  }
  return typeof payload.message === "string" && payload.message.trim()
    ? payload.message.trim()
    : fallback;
}
