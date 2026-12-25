/**
 * Single source of truth for the PixelMart API origin.
 *
 * Every data helper in `src/lib/*` imports `API_URL` from here instead of
 * reading `NEXT_PUBLIC_API_URL` itself, so a deployment configures exactly one
 * variable and a misconfiguration fails in exactly one place.
 *
 * In production browser requests use the frontend origin and Next.js rewrites
 * `/api/*` to `NEXT_PUBLIC_API_URL`, keeping auth cookies first-party.
 * Server-side rendering and development use the backend origin directly.
 */
const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/** Keep browser calls same-origin in production; retain absolute URLs on the server. */
export const API_URL =
  process.env.NODE_ENV === "production" && typeof window !== "undefined"
    ? window.location.origin
    : RAW_API_URL.replace(/\/+$/, "");

/** Builds an API URL for a path like `/api/cart`. */
export function apiUrl(path: string): string {
  const normalisedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_URL}${normalisedPath}`;
}
