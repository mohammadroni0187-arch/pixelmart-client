/**
 * Types and fetch helpers for the existing admin-only APIs:
 *   GET   ${NEXT_PUBLIC_API_URL}/api/admin/products?status=pending|approved|rejected|archived
 *   GET   ${NEXT_PUBLIC_API_URL}/api/admin/products/pending
 *   PATCH ${NEXT_PUBLIC_API_URL}/api/admin/products/:id/approve
 *   PATCH ${NEXT_PUBLIC_API_URL}/api/admin/products/:id/reject
 *   PATCH ${NEXT_PUBLIC_API_URL}/api/admin/products/:id/archive
 *   DELETE ${NEXT_PUBLIC_API_URL}/api/admin/products/:id
 *   GET   ${NEXT_PUBLIC_API_URL}/api/admin/seller-applications
 *   PATCH ${NEXT_PUBLIC_API_URL}/api/admin/seller-applications/:id/approve
 *   PATCH ${NEXT_PUBLIC_API_URL}/api/admin/seller-applications/:id/reject
 *
 * Every request sends Better Auth session cookies (`credentials: "include"`).
 * The backend restricts these routes to authenticated admins and returns
 * only real database records (pending queues).
 */
import { API_URL } from "@/lib/api";
import { isAbortError } from "@/lib/products";

/** Raw product document returned by GET /api/admin/products/pending. */
export interface AdminPendingProduct {
  _id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  currency?: string;
  category: string;
  /** Optional public thumbnail URL; missing/null renders category art. */
  image?: string | null;
  tags?: string[];
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export type AdminProductStatus = "pending" | "approved" | "rejected" | "archived";

/** Raw sellerApplication document returned by GET /api/admin/seller-applications. */
export interface AdminSellerApplication {
  _id: string;
  userId: string;
  name: string;
  email: string;
  storeName: string;
  description: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminPendingProductsResponse {
  success: true;
  total: number;
  products: AdminPendingProduct[];
}

export interface AdminSellerApplicationsResponse {
  success: true;
  total: number;
  applications: AdminSellerApplication[];
}

export class AdminAuthError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "AdminAuthError";
  }
}

export class AdminForbiddenError extends Error {
  constructor(message = "Only admin accounts can access this resource.") {
    super(message);
    this.name = "AdminForbiddenError";
  }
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
    method?: "GET" | "PATCH" | "DELETE";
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

export async function fetchPendingProducts(
  signal?: AbortSignal
): Promise<AdminPendingProductsResponse> {
  const payload = await adminRequest<AdminPendingProductsResponse>(
    "/api/admin/products/pending",
    {
      signal,
      fallback: "Could not load pending products",
    }
  );

  if (payload.success !== true || !Array.isArray(payload.products)) {
    throw new Error("The server returned an unexpected response.");
  }

  return {
    success: true,
    total:
      typeof payload.total === "number"
        ? payload.total
        : payload.products.length,
    products: payload.products,
  };
}

export async function fetchAdminProducts(
  status: AdminProductStatus,
  signal?: AbortSignal
): Promise<AdminPendingProductsResponse> {
  const payload = await adminRequest<AdminPendingProductsResponse>(
    `/api/admin/products?status=${encodeURIComponent(status)}`,
    { signal, fallback: `Could not load ${status} products` }
  );
  if (payload.success !== true || !Array.isArray(payload.products)) {
    throw new Error("The server returned an unexpected response.");
  }
  return {
    success: true,
    total:
      typeof payload.total === "number"
        ? payload.total
        : payload.products.length,
    products: payload.products,
  };
}

async function readActionMessage(
  payload: { success?: unknown; message?: unknown },
  fallback: string
): Promise<string> {
  if (payload.success !== true) {
    throw new Error("The server returned an unexpected response.");
  }
  return typeof payload.message === "string" && payload.message.trim()
    ? payload.message.trim()
    : fallback;
}

export async function approvePendingProduct(
  id: string,
  signal?: AbortSignal
): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/products/${encodeURIComponent(id)}/approve`,
    {
      method: "PATCH",
      signal,
      fallback: "Could not approve this product",
    }
  );
  return readActionMessage(payload, "Product approved successfully");
}

export async function rejectPendingProduct(
  id: string,
  reason: string,
  signal?: AbortSignal
): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/products/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",
      body: { reason },
      signal,
      fallback: "Could not reject this product",
    }
  );
  return readActionMessage(payload, "Product rejected successfully");
}

export async function archiveAdminProduct(id: string): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/products/${encodeURIComponent(id)}/archive`,
    { method: "PATCH", fallback: "Could not archive this product" }
  );
  return readActionMessage(payload, "Product archived successfully");
}

export async function deleteAdminProduct(id: string): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    { method: "DELETE", fallback: "Could not delete this product" }
  );
  return readActionMessage(payload, "Product deleted successfully");
}

export async function fetchPendingSellerApplications(
  signal?: AbortSignal
): Promise<AdminSellerApplicationsResponse> {
  const payload = await adminRequest<AdminSellerApplicationsResponse>(
    "/api/admin/seller-applications",
    {
      signal,
      fallback: "Could not load pending seller applications",
    }
  );

  if (payload.success !== true || !Array.isArray(payload.applications)) {
    throw new Error("The server returned an unexpected response.");
  }

  return {
    success: true,
    total:
      typeof payload.total === "number"
        ? payload.total
        : payload.applications.length,
    applications: payload.applications,
  };
}

export async function approveSellerApplication(
  id: string,
  signal?: AbortSignal
): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/seller-applications/${encodeURIComponent(id)}/approve`,
    {
      method: "PATCH",
      signal,
      fallback: "Could not approve this seller application",
    }
  );
  return readActionMessage(
    payload,
    "Seller application approved successfully"
  );
}

export async function rejectSellerApplication(
  id: string,
  reason: string,
  signal?: AbortSignal
): Promise<string> {
  const payload = await adminRequest<{ success?: boolean; message?: string }>(
    `/api/admin/seller-applications/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",
      body: { reason },
      signal,
      fallback: "Could not reject this seller application",
    }
  );
  return readActionMessage(
    payload,
    "Seller application rejected successfully"
  );
}
