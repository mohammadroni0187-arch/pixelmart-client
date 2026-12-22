/**
 * Types and fetch helpers for the seller application API:
 *   GET  ${API_URL}/api/seller-applications/mine
 *   POST ${API_URL}/api/seller-applications
 *
 * Mirrors pixelmart-server/src/modules/seller-applications/
 * seller-applications.routes.ts. Both endpoints require a Better Auth
 * session; the server derives the applicant identity from that session and
 * never accepts it from the request body.
 */
import { API_URL } from "@/lib/api";

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export interface SellerApplication {
  _id: string;
  storeName: string;
  description: string;
  status: SellerApplicationStatus;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface SellerApplicationStatusResponse {
  success: boolean;
  /** True when the caller's role is already `seller`. */
  isSeller: boolean;
  hasPendingApplication: boolean;
  application: SellerApplication | null;
}

export class SellerApplicationError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "SellerApplicationError";
    this.status = status;
  }
}

/** Field limits enforced by the server (kept in sync intentionally). */
export const STORE_NAME_MIN = 3;
export const STORE_NAME_MAX = 50;
export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 1000;

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    const payload: unknown = await response.json();
    if (typeof payload === "object" && payload !== null) {
      return payload as Record<string, unknown>;
    }
  } catch {
    // fall through to the generic error below
  }
  throw new SellerApplicationError(
    "The server returned an unexpected response. Please try again.",
    response.status
  );
}

/** Loads the caller's current application state (or `null` when signed out). */
export async function fetchMySellerApplication(
  signal?: AbortSignal
): Promise<SellerApplicationStatusResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/seller-applications/mine`, {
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
    throw new SellerApplicationError(
      "Couldn't reach PixelMart. Make sure the server is running and try again.",
      0
    );
  }

  const payload = await readJson(response);

  if (!response.ok || payload.success !== true) {
    throw new SellerApplicationError(
      typeof payload.message === "string"
        ? payload.message
        : "Failed to load your seller application.",
      response.status
    );
  }

  return payload as unknown as SellerApplicationStatusResponse;
}

/**
 * Submits a new application. Throws `SellerApplicationError` with the
 * server's message so the form can display it verbatim.
 */
export async function submitSellerApplication(input: {
  storeName: string;
  description: string;
}): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/seller-applications`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        storeName: input.storeName.trim(),
        description: input.description.trim(),
      }),
    });
  } catch {
    throw new SellerApplicationError(
      "Couldn't reach PixelMart. Make sure the server is running and try again.",
      0
    );
  }

  const payload = await readJson(response);

  if (!response.ok || payload.success !== true) {
    throw new SellerApplicationError(
      typeof payload.message === "string"
        ? payload.message
        : "Failed to submit your application.",
      response.status
    );
  }
}
