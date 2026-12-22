/**
 * Types and helpers for the public auth feature-flag endpoint:
 *   GET ${API_URL}/api/auth-config
 *
 * Mirrors pixelmart-server/src/modules/meta/config.routes.ts. The response
 * contains only booleans — never credential values.
 */
import { API_URL } from "@/lib/api";

export interface AuthProvidersResponse {
  success: boolean;
  providers: {
    email: boolean;
    google: boolean;
  };
}

/** Default assumed while the flag request is in flight: email always works. */
export const DEFAULT_PROVIDERS: AuthProvidersResponse["providers"] = {
  email: true,
  google: false,
};

/**
 * Loads which sign-in providers the server has configured. Any failure
 * degrades to the conservative default (Google hidden) rather than showing a
 * button that would only fail at the OAuth step.
 */
export async function fetchAuthProviders(
  signal?: AbortSignal
): Promise<AuthProvidersResponse["providers"]> {
  try {
    const response = await fetch(`${API_URL}/api/auth-config`, {
      credentials: "include",
      cache: "no-store",
      signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) return DEFAULT_PROVIDERS;

    const payload: unknown = await response.json();
    if (
      typeof payload === "object" &&
      payload !== null &&
      "providers" in payload
    ) {
      const providers = (payload as AuthProvidersResponse).providers;
      if (providers && typeof providers.google === "boolean") {
        return { email: providers.email !== false, google: providers.google };
      }
    }
    return DEFAULT_PROVIDERS;
  } catch {
    return DEFAULT_PROVIDERS;
  }
}
