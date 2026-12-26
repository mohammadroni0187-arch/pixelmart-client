"use client";

import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient, NETWORK_ERROR_MESSAGE } from "@/lib/auth-client";
import {
  fetchAuthProviders,
  type AuthProvidersResponse,
} from "@/lib/auth-providers";

/**
 * Google sign-in button shared by the login and signup forms.
 *
 * Visibility comes from `GET /api/auth-config`: the server only enables the
 * Better Auth `socialProviders.google` block when GOOGLE_CLIENT_ID and
 * GOOGLE_CLIENT_SECRET are both set, and this flag tells the UI the same
 * thing — so no dead button is ever rendered on a deployment without Google
 * credentials. While the flag loads the button stays hidden.
 *
 * The redirect target must be a same-site path (the server also validates it
 * via Better Auth's trustedOrigins), so callers pass it through
 * `safeRedirectPath` first.
 */
export function GoogleSignInButton({
  callbackURL,
  label = "Continue with Google",
}: {
  callbackURL?: string;
  label?: string;
}) {
  const [providers, setProviders] = useState<
    AuthProvidersResponse["providers"] | null
  >(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchAuthProviders(controller.signal).then(setProviders);
    return () => controller.abort();
  }, []);

  // Hidden until the server confirms Google is configured (and forever if the
  // flag can't be read — better no button than a failing one).
  if (!providers?.google) return null;

  const handleSignIn = async () => {
    if (pending) return;
    setError(null);
    setPending(true);
    const toastId = toast.loading("Redirecting to Google...");

    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const targetPath =
        callbackURL && callbackURL.startsWith("/") ? callbackURL : "/";

      const {
        data: signInData,
        error: signInError,
      } = await authClient.signIn.social({
        provider: "google",
        callbackURL: origin ? `${origin}${targetPath}` : targetPath,
        ...(origin ? { errorCallbackURL: `${origin}/login` } : {}),
      });

      if (signInError) {
        const message =
          signInError.message ?? "Google sign-in failed. Please try again.";
        setError(message);
        toast.error(message, { id: toastId });
        setPending(false);
        return;
      }

      if (!signInData?.url) {
        // A 200 without a redirect target means Google was never reached —
        // resolve the loading toast as an error instead of leaving it
        // spinning forever.
        const message = "Google sign-in could not be started. Please try again.";
        setError(message);
        toast.error(message, { id: toastId });
        setPending(false);
        return;
      }

      // On success Better Auth redirects the browser to Google, so the
      // button stays disabled until the navigation happens.
    } catch (cause) {
      const message =
        cause instanceof TypeError
          ? NETWORK_ERROR_MESSAGE
          : "Something went wrong while starting Google sign-in.";
      setError(message);
      toast.error(message, { id: toastId });
      setPending(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-11 w-full gap-2.5 rounded-xl text-[0.95rem] font-medium"
        disabled={pending}
        aria-disabled={pending}
        onClick={handleSignIn}
      >
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <GoogleGlyph />
        )}
        {pending ? "Redirecting to Google…" : label}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Official four-colour Google "G" mark (inline so no extra asset ships). */
function GoogleGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4.5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.28a12 12 0 0 0 0 10.76l3.99-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l3.99 3.1C6.22 6.88 8.87 4.77 12 4.77z"
      />
    </svg>
  );
}
