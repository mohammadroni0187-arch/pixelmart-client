"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  authClient,
  authErrorMessage,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Matches the server default (`emailAndPassword.minPasswordLength = 8`). */
const MIN_PASSWORD_LENGTH = 8;

type FieldName = "name" | "email" | "password" | "confirmPassword";
type FieldErrors = Partial<Record<FieldName, string>>;

/**
 * Sign-up form backed by the real Better Auth endpoint
 * `POST /api/auth/sign-up/email` on pixelmart-server. A successful sign-up
 * creates the session immediately (the server returns a session cookie).
 */
export function SignupForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      next.name = "Enter your full name.";
    } else if (trimmedName.length < 2) {
      next.name = "Your name must be at least 2 characters.";
    }

    if (!trimmedEmail) {
      next.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "That doesn't look like a valid email address.";
    }

    if (!password) {
      next.password = "Create a password.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (!confirmPassword) {
      next.confirmPassword = "Confirm your password.";
    } else if (confirmPassword !== password) {
      next.confirmPassword = "Passwords don't match.";
    }

    return next;
  };

  const clearFieldError = (field: FieldName) => {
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
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        setFormError(
          authErrorMessage(
            error,
            "We couldn't create your account. Check your details and try again."
          )
        );
        setPending(false);
        return;
      }

      // Success: the server created the user and set a session cookie —
      // navigate home and keep the button disabled during the transition.
      router.push("/");
    } catch (cause) {
      setFormError(
        cause instanceof TypeError
          ? NETWORK_ERROR_MESSAGE
          : "Something went wrong while creating your account. Please try again."
      );
      setPending(false);
    }
  };

  const passwordField = (
    <div className="space-y-1.5">
      <label
        htmlFor="signup-password"
        className="text-sm leading-none font-medium"
      >
        Password
      </label>
      <div className="relative">
        <Input
          id="signup-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          disabled={pending}
          required
          minLength={MIN_PASSWORD_LENGTH}
          className="pr-10"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={
            errors.password ? "signup-password-error" : "signup-password-hint"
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
      {errors.password ? (
        <p id="signup-password-error" className="text-sm text-destructive">
          {errors.password}
        </p>
      ) : (
        <p id="signup-password-hint" className="text-xs text-muted-foreground">
          Use at least {MIN_PASSWORD_LENGTH} characters.
        </p>
      )}
    </div>
  );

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
        <label htmlFor="signup-name" className="text-sm leading-none font-medium">
          Full name
        </label>
        <Input
          id="signup-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Alex Doe"
          value={name}
          disabled={pending}
          required
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "signup-name-error" : undefined}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError("name");
          }}
        />
        {errors.name && (
          <p id="signup-name-error" className="text-sm text-destructive">
            {errors.name}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="signup-email" className="text-sm leading-none font-medium">
          Email
        </label>
        <Input
          id="signup-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          disabled={pending}
          required
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "signup-email-error" : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError("email");
          }}
        />
        {errors.email && (
          <p id="signup-email-error" className="text-sm text-destructive">
            {errors.email}
          </p>
        )}
      </div>

      {passwordField}

      <div className="space-y-1.5">
        <label
          htmlFor="signup-confirm-password"
          className="text-sm leading-none font-medium"
        >
          Confirm password
        </label>
        <Input
          id="signup-confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirmPassword}
          disabled={pending}
          required
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={
            errors.confirmPassword ? "signup-confirm-error" : undefined
          }
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearFieldError("confirmPassword");
          }}
        />
        {errors.confirmPassword && (
          <p id="signup-confirm-error" className="text-sm text-destructive">
            {errors.confirmPassword}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={pending}
        aria-disabled={pending}
      >
        {pending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
        {pending ? "Creating account…" : "Create Account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
