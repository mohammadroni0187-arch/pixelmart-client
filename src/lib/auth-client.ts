
/**
 * Single Better Auth client for the PixelMart frontend.
 *
 * The backend mounts Better Auth at:
 * `${BETTER_AUTH_URL}/api/auth/*`
 *
 * In production, the frontend communicates with its own origin.
 * Next.js rewrites /api/* requests to the Express backend.
 *
 * Credentials are explicitly included so authentication cookies
 * are sent and received with requests.
 */

import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { API_URL } from "@/lib/api";

export type UserRole = "admin" | "seller" | "buyer";

/**
 * The app-wide Better Auth client.
 * Do not create additional instances.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,

  fetchOptions: {
    credentials: "include",
  },

  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: true,
          input: false,
        },
        isBlocked: {
          type: "boolean",
          required: true,
          input: false,
        },
      },
    }),
  ],
});

/** Shown when the Better Auth server cannot be reached. */
export const NETWORK_ERROR_MESSAGE =
  "Couldn't reach PixelMart. Make sure the server is running and try again.";

/** Friendly messages for known authentication errors. */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    "That email and password don't match an account.",

  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account already exists with this email address. Try signing in instead.",

  USER_ALREADY_EXISTS:
    "An account already exists with this email address. Try signing in instead.",

  INVALID_EMAIL:
    "Enter a valid email address.",

  INVALID_PASSWORD:
    "Enter a valid password.",

  PASSWORD_TOO_SHORT:
    "Your password must be at least 8 characters.",

  PASSWORD_TOO_LONG:
    "That password is too long.",

  VALIDATION_ERROR:
    "Please check your details and try again.",

  MISSING_FIELD:
    "Please fill in every field.",

  INVALID_ORIGIN:
    "This request was blocked. Refresh the page and try again.",

  MISSING_OR_NULL_ORIGIN:
    "This request was blocked. Refresh the page and try again.",

  state_mismatch:
    "Your sign-in session expired or was already used. Please try again.",

  state_security_mismatch:
    "Your sign-in session expired or could not be verified. Please try again.",

  account_not_linked:
    "An account with this email already exists and could not be linked automatically.",

  access_denied:
    "Google sign-in was cancelled.",

  ACCOUNT_BLOCKED:
    "Your account has been blocked.",
};

/**
 * Converts a Better Auth error into a user-friendly message.
 * Never logs credentials, tokens, or raw payloads.
 */
export function authErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (typeof error !== "object" || error === null) {
    return fallback;
  }

  const { code, message } = error as {
    code?: string;
    message?: string;
  };

  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }

  if (typeof message === "string" && message.trim()) {
    return message.trim();
  }

  return fallback;
}

/**
 * Proves that a credential sign-in actually produced a retrievable session.
 *
 * A 200 from `/sign-in/email` is not enough to claim success: if the browser
 * dropped the session cookie (cross-site cookie blocking, wrong domain, a
 * failed proxy hop), no session exists even though the server "succeeded".
 * The UI must only show a success toast when `GET /api/auth/get-session`
 * returns the signed-in user on the next request.
 */

export async function confirmSession() {
  try {
    const { data } = await authClient.getSession({
      query: { disableCookieCache: true },
      fetchOptions: { cache: "no-store" },
    });
    return data?.user ?? null;
  } catch {
    return null;
  }
}

export const SESSION_NOT_SAVED_MESSAGE =
  "Your credentials were accepted, but your browser did not keep the session. Check that cookies are allowed for this site and try again.";
