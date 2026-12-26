
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, LoaderCircle, Lock, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_SUBMIT_CLASS,
  AuthCheckbox,
  AuthFieldIcon,
  FieldError,
  FormAlert,
  PasswordToggle,
} from "@/components/auth/auth-form-parts";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import {
  authClient,
  authErrorMessage,
  confirmSession,
  NETWORK_ERROR_MESSAGE,
  SESSION_NOT_SAVED_MESSAGE,
} from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/";
  }

  try {
    const parsed = new URL(raw, "http://localhost");

    if (parsed.origin !== "http://localhost") return "/";

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

type FieldErrors = Partial<Record<"email" | "password", string>>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawRedirect = searchParams.get("redirect");
  const resolvedRedirect = safeRedirectPath(rawRedirect);

  const explicitRedirect =
    rawRedirect !== null && resolvedRedirect !== "/"
      ? resolvedRedirect
      : null;

  const redirectTarget = explicitRedirect ?? "/";

  const oauthError = searchParams.get("error");

  const initialFormError = oauthError
    ? authErrorMessage(
        { code: oauthError },
        "Sign-in could not be completed. Please try again."
      )
    : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(
    initialFormError
  );
  const [pending, setPending] = useState(false);

  // Redirect users who already have an active session.
  const {
    data: liveSession,
    isPending: sessionPending,
  } = authClient.useSession();

  useEffect(() => {
    if (sessionPending || !liveSession?.user) return;

    router.replace(
      explicitRedirect ?? getDashboardPath(liveSession.user.role)
    );
  }, [sessionPending, liveSession, router, explicitRedirect]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      next.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "That doesn't look like a valid email address.";
    }

    if (!password) {
      next.password = "Enter your password.";
    }

    return next;
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((previous) =>
      previous[field]
        ? { ...previous, [field]: undefined }
        : previous
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (pending) return;

    setFormError(null);

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);

    const toastId = toast.loading("Signing you in...");

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (error) {
        const message = authErrorMessage(
          error,
          "We couldn't sign you in. Check your details and try again."
        );

        setFormError(message);
        toast.error(message, { id: toastId });
        setPending(false);
        return;
      }

      // Verify that the browser actually has an active session.
      const sessionUser = await confirmSession();

      if (!sessionUser) {
        setFormError(SESSION_NOT_SAVED_MESSAGE);
        toast.error(SESSION_NOT_SAVED_MESSAGE, { id: toastId });
        setPending(false);
        return;
      }

      toast.success("Signed in successfully.", { id: toastId });

      // Reload the page with the verified session cookie.
      window.location.assign(
        explicitRedirect ?? getDashboardPath(sessionUser.role)
      );
    } catch (cause) {
      const message =
        cause instanceof TypeError
          ? NETWORK_ERROR_MESSAGE
          : "Something went wrong while signing you in. Please try again.";

      setFormError(message);
      toast.error(message, { id: toastId });
      setPending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-4"
    >
      {formError && <FormAlert>{formError}</FormAlert>}

      <div className="space-y-2">
        <label htmlFor="login-email" className={AUTH_LABEL_CLASS}>
          Email
        </label>

        <div className="relative">
          <AuthFieldIcon icon={Mail} />

          <Input
            id="login-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            disabled={pending}
            required
            className={AUTH_INPUT_CLASS}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={
              errors.email ? "login-email-error" : undefined
            }
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
          />
        </div>

        {errors.email && (
          <FieldError id="login-email-error">
            {errors.email}
          </FieldError>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="login-password" className={AUTH_LABEL_CLASS}>
          Password
        </label>

        <div className="relative">
          <AuthFieldIcon icon={Lock} />

          <Input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            disabled={pending}
            required
            className={`${AUTH_INPUT_CLASS} pr-11`}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
          />

          <PasswordToggle
            visible={showPassword}
            onToggle={() =>
              setShowPassword((value) => !value)
            }
          />
        </div>

        {errors.password && (
          <FieldError id="login-password-error">
            {errors.password}
          </FieldError>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <AuthCheckbox
          checked={rememberMe}
          disabled={pending}
          onCheckedChange={(checked) => setRememberMe(checked)}
        >
          Remember me
        </AuthCheckbox>
      </div>

      <Button
        type="submit"
        size="lg"
        className={AUTH_SUBMIT_CLASS}
        disabled={pending}
        aria-disabled={pending}
      >
        {pending && (
          <LoaderCircle
            aria-hidden="true"
            className="animate-spin"
          />
        )}

        {pending ? "Signing in…" : "Sign In"}

        {!pending && <ArrowRight aria-hidden="true" />}
      </Button>

      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-border"
          />
          <span className="text-xs font-medium text-muted-foreground">
            or
          </span>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-border"
          />
        </div>

        <GoogleSignInButton
          callbackURL={
            redirectTarget === "/" ? "/login" : redirectTarget
          }
        />
      </div>

      <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-violet-700 underline-offset-4 hover:underline dark:text-violet-300"
        >
          Sign Up
        </Link>
      </p>
    </form>
  );
}
