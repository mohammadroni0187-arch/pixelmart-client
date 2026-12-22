/**
 * Types and fetch helpers for the buyer-only persistent cart API:
 *   GET    ${NEXT_PUBLIC_API_URL}/api/cart
 *   POST   ${NEXT_PUBLIC_API_URL}/api/cart/items
 *   DELETE ${NEXT_PUBLIC_API_URL}/api/cart/items/:productId
 *
 * Mirrors pixelmart-server/src/modules/cart/cart.routes.ts.
 * Every request sends credentials so Better Auth session cookies are included.
 */
import { API_URL } from "@/lib/api";
import { isAbortError, type Product } from "@/lib/products";

export interface CartItem {
  productId: string;
  addedAt: string;
  product: Product;
}

export interface UnavailableCartItem {
  productId: string;
  addedAt: string;
}

export interface CartSummary {
  itemCount: number;
  unavailableCount: number;
  currency: string;
  subtotal: number;
}

export interface CartResponse {
  success: boolean;
  items: CartItem[];
  unavailableItems: UnavailableCartItem[];
  summary: CartSummary;
}

export interface AddCartItemResponse {
  success: boolean;
  message: string;
  item: CartItem;
}

export class CartAuthError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "CartAuthError";
  }
}

export class CartForbiddenError extends Error {
  constructor(message = "Only buyer accounts can access the cart.") {
    super(message);
    this.name = "CartForbiddenError";
  }
}

export class CartDuplicateError extends Error {
  constructor(message = "This product is already in your cart.") {
    super(message);
    this.name = "CartDuplicateError";
  }
}

export class CartNotFoundError extends Error {
  constructor(message = "Product not found or unavailable.") {
    super(message);
    this.name = "CartNotFoundError";
  }
}

export function formatCartPrice(amount: number, currency = "USD"): string {
  const safeCurrency =
    typeof currency === "string" && /^[A-Z]{3}$/.test(currency.trim())
      ? currency.trim()
      : "USD";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
    }).format(amount);
  } catch {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }
}

export function formatCartDate(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date);
}

async function readMessage(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    if (typeof body?.message === "string" && body.message.trim()) {
      return body.message.trim();
    }
  } catch {
    // Ignore invalid JSON error bodies and fall back.
  }
  return fallback;
}

async function throwForStatus(
  response: Response,
  fallback: string
): Promise<never> {
  const message = await readMessage(response, fallback);

  if (response.status === 401) throw new CartAuthError(message);
  if (response.status === 403) throw new CartForbiddenError(message);
  if (response.status === 404) throw new CartNotFoundError(message);
  if (response.status === 409) throw new CartDuplicateError(message);

  throw new Error(message);
}

export async function fetchCart(signal?: AbortSignal): Promise<CartResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/cart`, {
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
    await throwForStatus(
      response,
      `Could not load your cart (status ${response.status}).`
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
    !Array.isArray(record.items) ||
    !Array.isArray(record.unavailableItems) ||
    typeof record.summary !== "object" ||
    record.summary === null
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload as CartResponse;
}

export async function addToCart(
  productId: string,
  signal?: AbortSignal
): Promise<AddCartItemResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/cart/items`, {
      method: "POST",
      signal,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ productId }),
    });
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  if (!response.ok) {
    await throwForStatus(
      response,
      `Could not add this product to your cart (status ${response.status}).`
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
  if (record.success !== true || typeof record.item !== "object" || record.item === null) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload as AddCartItemResponse;
}

export function notifyCartUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("pixelmart:cart-updated"));
  }
}

export async function removeFromCart(
  productId: string,
  signal?: AbortSignal
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(
      `${API_URL}/api/cart/items/${encodeURIComponent(productId)}`,
      {
        method: "DELETE",
        signal,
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
    await throwForStatus(
      response,
      `Could not remove this product from your cart (status ${response.status}).`
    );
  }
}
