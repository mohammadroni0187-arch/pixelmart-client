/**
 * Types and fetch helpers for buyer-only order and Stripe Checkout APIs:
 *   POST ${NEXT_PUBLIC_API_URL}/api/orders
 *   GET  ${NEXT_PUBLIC_API_URL}/api/orders
 *   GET  ${NEXT_PUBLIC_API_URL}/api/orders/:id
 *   POST ${NEXT_PUBLIC_API_URL}/api/payments/stripe/checkout
 *   POST ${NEXT_PUBLIC_API_URL}/api/payments/stripe/confirm
 *
 * Payment verification never happens in the browser; the backend verifies
 * Stripe webhook signatures and re-fetches Checkout Sessions server-side
 * before marking any order paid.
 */
import { isAbortError } from "@/lib/products";

export type OrderStatus = "pending" | "paid" | "failed" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

export interface OrderItem {
  productId: string;
  sellerId: string;
  title: string;
  category: string;
  /** Optional public thumbnail URL snapshot (older orders may omit it). */
  image?: string | null;
  price: number;
  priceCents: number;
  currency: string;
}

export interface OrderPaymentDetails {
  valId?: string;
  bankTranId?: string;
  cardType?: string;
  cardBrand?: string;
  validatedAt?: string;
  failureReason?: string;
}

export interface Order {
  _id: string;
  tranId: string;
  items: OrderItem[];
  currency: string;
  totalCents: number;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: string;
  payment: OrderPaymentDetails;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrdersResponse {
  success: boolean;
  pagination: OrdersPagination;
  orders: Order[];
}

export interface StripeCheckoutInitResponse {
  success: true;
  orderId: string;
  tranId: string;
  checkoutUrl: string;
}

export interface StripeConfirmResponse {
  success: true;
  orderId: string;
  paymentStatus: PaymentStatus;
  alreadyPaid?: boolean;
}

export class OrderAuthError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "OrderAuthError";
  }
}

export class OrderForbiddenError extends Error {
  constructor(message = "Only buyer accounts can access orders.") {
    super(message);
    this.name = "OrderForbiddenError";
  }
}

export class OrderNotFoundError extends Error {
  constructor(message = "Order not found.") {
    super(message);
    this.name = "OrderNotFoundError";
  }
}

export class DuplicatePendingOrderError extends Error {
  public readonly orderId?: string;
  public readonly tranId?: string;
  public readonly order?: Order;

  constructor(
    message: string,
    extra: { orderId?: string; tranId?: string; order?: Order } = {}
  ) {
    super(message);
    this.name = "DuplicatePendingOrderError";
    this.orderId = extra.orderId;
    this.tranId = extra.tranId;
    this.order = extra.order;
  }
}

export class PaymentNotConfiguredError extends Error {
  public readonly orderId?: string;
  public readonly tranId?: string;

  constructor(
    message: string,
    extra: { orderId?: string; tranId?: string } = {}
  ) {
    super(message);
    this.name = "PaymentNotConfiguredError";
    this.orderId = extra.orderId;
    this.tranId = extra.tranId;
  }
}

export class OrderNotPendingError extends Error {
  public readonly orderId?: string;
  public readonly paymentStatus?: PaymentStatus;

  constructor(
    message: string,
    extra: { orderId?: string; paymentStatus?: PaymentStatus } = {}
  ) {
    super(message);
    this.name = "OrderNotPendingError";
    this.orderId = extra.orderId;
    this.paymentStatus = extra.paymentStatus;
  }
}

const DEFAULT_API_URL = "http://localhost:5000";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL
).replace(/\/+$/, "");

async function parseErrorBody(response: Response): Promise<Record<string, unknown>> {
  try {
    const data = await response.json();
    if (typeof data === "object" && data !== null) {
      return data as Record<string, unknown>;
    }
  } catch {
    // Ignore invalid JSON.
  }
  return {};
}

function messageFrom(body: Record<string, unknown>, fallback: string): string {
  const msg = body.message;
  return typeof msg === "string" && msg.trim() ? msg.trim() : fallback;
}

export function isSafeHttpsRedirect(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Stripe Checkout URLs are always served from *.stripe.com over HTTPS.
 * Anything else is rejected before the browser is redirected.
 */
export function isSafeStripeCheckoutUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "stripe.com" ||
        parsed.hostname.endsWith(".stripe.com")) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

export async function createOrder(signal?: AbortSignal): Promise<Order> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/orders`, {
      method: "POST",
      signal,
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const msg = messageFrom(body, `Could not create order (status ${response.status}).`);
    if (response.status === 401) throw new OrderAuthError(msg);
    if (response.status === 403) throw new OrderForbiddenError(msg);
    if (response.status === 409 && body.code === "DUPLICATE_PENDING_ORDER") {
      throw new DuplicatePendingOrderError(msg, {
        orderId: typeof body.orderId === "string" ? body.orderId : undefined,
        tranId: typeof body.tranId === "string" ? body.tranId : undefined,
        order:
          typeof body.order === "object" && body.order !== null
            ? (body.order as Order)
            : undefined,
      });
    }
    throw new Error(msg);
  }

  const payload = (await response.json()) as { success?: boolean; order?: Order };
  if (payload?.success !== true || !payload.order) {
    throw new Error("The server returned an unexpected order response.");
  }
  return payload.order;
}

export async function fetchOrders(
  page = 1,
  limit = 10,
  signal?: AbortSignal
): Promise<OrdersResponse> {
  const url = new URL(`${API_URL}/api/orders`);
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));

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
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const msg = messageFrom(body, `Could not load orders (status ${response.status}).`);
    if (response.status === 401) throw new OrderAuthError(msg);
    if (response.status === 403) throw new OrderForbiddenError(msg);
    throw new Error(msg);
  }

  const payload = (await response.json()) as OrdersResponse;
  if (!payload?.success || !Array.isArray(payload.orders)) {
    throw new Error("The server returned an unexpected response.");
  }
  return payload;
}

export async function fetchOrderById(
  orderId: string,
  signal?: AbortSignal
): Promise<Order> {
  const trimmed = orderId.trim();
  if (!trimmed) {
    throw new OrderNotFoundError();
  }

  let response: Response;
  try {
    response = await fetch(
      `${API_URL}/api/orders/${encodeURIComponent(trimmed)}`,
      {
        signal,
        cache: "no-store",
        credentials: "include",
        headers: { Accept: "application/json" },
      }
    );
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const msg = messageFrom(body, `Could not load order (status ${response.status}).`);
    if (response.status === 401) throw new OrderAuthError(msg);
    if (response.status === 403) throw new OrderForbiddenError(msg);
    if (response.status === 404) throw new OrderNotFoundError(msg);
    throw new Error(msg);
  }

  const payload = (await response.json()) as { success?: boolean; order?: Order };
  if (payload?.success !== true || !payload.order) {
    throw new Error("The server returned an unexpected response.");
  }
  return payload.order;
}

export async function initiateStripeCheckout(
  orderId: string,
  signal?: AbortSignal
): Promise<StripeCheckoutInitResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/payments/stripe/checkout`, {
      method: "POST",
      signal,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ orderId }),
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const msg = messageFrom(
      body,
      `Could not start payment (status ${response.status}).`
    );
    if (response.status === 401) throw new OrderAuthError(msg);
    if (response.status === 403) throw new OrderForbiddenError(msg);
    if (response.status === 404) throw new OrderNotFoundError(msg);
    if (
      response.status === 503 &&
      body.code === "PAYMENT_GATEWAY_NOT_CONFIGURED"
    ) {
      throw new PaymentNotConfiguredError(msg, {
        orderId: typeof body.orderId === "string" ? body.orderId : undefined,
        tranId: typeof body.tranId === "string" ? body.tranId : undefined,
      });
    }
    throw new Error(msg);
  }

  const payload = (await response.json()) as Partial<StripeCheckoutInitResponse>;
  if (
    payload.success !== true ||
    typeof payload.checkoutUrl !== "string" ||
    !isSafeStripeCheckoutUrl(payload.checkoutUrl) ||
    typeof payload.orderId !== "string" ||
    typeof payload.tranId !== "string"
  ) {
    throw new Error("The server returned an invalid payment redirect URL.");
  }

  return payload as StripeCheckoutInitResponse;
}

/**
 * Asks the backend to re-verify the Stripe Checkout Session server-side
 * (fetched from Stripe with the secret key) and settle the order. Used when
 * the buyer returns to the success page. The frontend never decides payment
 * status itself — it only renders whatever the server reports.
 */
export async function confirmStripeCheckout(
  params: { orderId: string; sessionId: string },
  signal?: AbortSignal
): Promise<StripeConfirmResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/payments/stripe/confirm`, {
      method: "POST",
      signal,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(params),
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const msg = messageFrom(
      body,
      `Could not verify payment (status ${response.status}).`
    );
    if (response.status === 401) throw new OrderAuthError(msg);
    if (response.status === 403) throw new OrderForbiddenError(msg);
    if (response.status === 404) throw new OrderNotFoundError(msg);
    if (response.status === 409) {
      throw new OrderNotPendingError(msg, {
        orderId: typeof body.orderId === "string" ? body.orderId : undefined,
        paymentStatus:
          typeof body.paymentStatus === "string" &&
          (body.paymentStatus === "pending" ||
            body.paymentStatus === "paid" ||
            body.paymentStatus === "failed" ||
            body.paymentStatus === "cancelled")
            ? body.paymentStatus
            : undefined,
      });
    }
    if (
      response.status === 503 &&
      body.code === "PAYMENT_GATEWAY_NOT_CONFIGURED"
    ) {
      throw new PaymentNotConfiguredError(msg, {
        orderId: typeof body.orderId === "string" ? body.orderId : undefined,
        tranId: typeof body.tranId === "string" ? body.tranId : undefined,
      });
    }
    throw new Error(msg);
  }

  const payload = (await response.json()) as Partial<StripeConfirmResponse>;
  if (
    payload.success !== true ||
    typeof payload.orderId !== "string" ||
    typeof payload.paymentStatus !== "string"
  ) {
    throw new Error("The server returned an unexpected payment response.");
  }

  return payload as StripeConfirmResponse;
}

export async function downloadOrderProduct(
  orderId: string,
  productId: string
): Promise<string> {
  const response = await fetch(
    `${API_URL}/api/orders/${encodeURIComponent(orderId)}/items/${encodeURIComponent(productId)}/download`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    const body = await parseErrorBody(response);

    throw new Error(
      messageFrom(body, `Download failed (status ${response.status}).`)
    );
  }

  const payload = (await response.json()) as {
    success?: boolean;
    downloadUrl?: string;
  };

  if (
    payload.success !== true ||
    typeof payload.downloadUrl !== "string" ||
    !isSafeHttpsRedirect(payload.downloadUrl)
  ) {
    throw new Error("The server returned an invalid download URL.");
  }

  return payload.downloadUrl;
}