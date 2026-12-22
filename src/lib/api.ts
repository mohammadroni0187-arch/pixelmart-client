/**
 * Single source of truth for the PixelMart API origin.
 *
 * Every data helper in `src/lib/*` imports `API_URL` from here instead of
 * reading `NEXT_PUBLIC_API_URL` itself, so a deployment configures exactly one
 * variable and a misconfiguration fails in exactly one place.
 *
 * Resolution order:
 *   1. `NEXT_PUBLIC_API_URL` — the API origin (`https://api.example.com`).
 *      REQUIRED in production; see the README's deployment section.
 *   2. `/api` — same-origin fallback. Only correct when a reverse proxy in
 *      front of this app forwards `/api/*` to the Express server.
 *   3. `http://localhost:5000` — local development default.
 */
const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "/api" : "http://localhost:5000");

/** Normalised API origin: no trailing slash, always a string. */
export const API_URL = RAW_API_URL.replace(/\/+$/, "");

/** Builds an API URL for a path like `/api/cart`. */
export function apiUrl(path: string): string {
  const normalisedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_URL}${normalisedPath}`;
}
