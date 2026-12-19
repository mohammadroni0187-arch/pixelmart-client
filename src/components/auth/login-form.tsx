"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Checkbox } from "@base-ui/react/checkbox";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  authClient,
  authErrorMessage,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = Partial<Record<"email" | "password", string>>;

/**
 * Sign-in form backed by the real Better Auth endpoint
 * `POST /api/auth/sign-in/email` on pixelmart-server.
 *
 * "Remember me" maps to the route's `rememberMe` body field. There is no
 * forgot-password link because the server has no password recovery flow
 * configured.
 */
export function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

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
      previous[field] ? { ...previous, [field]: undefined } : previous
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    setFormError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (error) {
        setFormError(
          authErrorMessage(
            error,
            "We couldn't sign you in. Check your details and try again."
          )
        );
        setPending(false);
        return;
      }

      // Success: the session cookie is set — navigate home and keep the
      // button disabled until the transition completes.
      router.push("/");
    } catch (cause) {
      setFormError(
        cause instanceof TypeError
          ? NETWORK_ERROR_MESSAGE
          : "Something went wrong while signing you in. Please try again."
      );
      setPending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="mt-7 space-y-5"
    >
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {formError}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="login-email"
          className="text-sm leading-none font-medium"
        >
          Email
        </label>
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
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError("email");
          }}
        />
        {errors.email && (
          <p id="login-email-error" className="text-sm text-destructive">
            {errors.email}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="text-sm leading-none font-medium"
        >
          Password
        </label>
        <div className="relative">
          <Input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            disabled={pending}
            required
            className="pr-10"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p id="login-password-error" className="text-sm text-destructive">
            {errors.password}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground select-none">
          <Checkbox.Root
            checked={rememberMe}
            disabled={pending}
            onCheckedChange={(checked) => setRememberMe(checked)}
            className="flex size-4.5 shrink-0 items-center justify-center rounded border border-input bg-background transition-colors outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50 data-checked:border-primary data-checked:bg-primary data-disabled:opacity-50"
          >
            <Checkbox.Indicator>
              <Check aria-hidden="true" className="size-3 text-primary-foreground" />
            </Checkbox.Indicator>
          </Checkbox.Root>
          Remember me
        </label>
        {/* No forgot-password link: pixelmart-server has no recovery flow. */}
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={pending}
        aria-disabled={pending}
      >
        {pending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
        {pending ? "Signing in…" : "Sign In"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign Up
        </Link>
      </p>
    </form>
  );
}
