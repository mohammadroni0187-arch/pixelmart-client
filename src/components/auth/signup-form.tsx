"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CircleCheck,
  LoaderCircle,
  Lock,
  Mail,
  User,
} from "lucide-react";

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
import {
  authClient,
  authErrorMessage,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Matches the server default (`emailAndPassword.minPasswordLength = 8`). */
const MIN_PASSWORD_LENGTH = 8;

type FieldName = "name" | "email" | "password" | "confirmPassword" | "terms";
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
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

    if (!acceptedTerms) {
      next.terms = "Please accept the Terms of Service and Privacy Policy.";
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

  const meetsMinLength = password.length >= MIN_PASSWORD_LENGTH;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="mt-7 space-y-5"
    >
      {formError && <FormAlert>{formError}</FormAlert>}

      <div className="space-y-2">
        <label htmlFor="signup-name" className={AUTH_LABEL_CLASS}>
          Full name
        </label>
        <div className="relative">
          <AuthFieldIcon icon={User} />
          <Input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Alex Doe"
            value={name}
            disabled={pending}
            required
            className={AUTH_INPUT_CLASS}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
          />
        </div>
        {errors.name && (
          <FieldError id="signup-name-error">{errors.name}</FieldError>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="signup-email" className={AUTH_LABEL_CLASS}>
          Email
        </label>
        <div className="relative">
          <AuthFieldIcon icon={Mail} />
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
            className={AUTH_INPUT_CLASS}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
          />
        </div>
        {errors.email && (
          <FieldError id="signup-email-error">{errors.email}</FieldError>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="signup-password" className={AUTH_LABEL_CLASS}>
          Password
        </label>
        <div className="relative">
          <AuthFieldIcon icon={Lock} />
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
            className={`${AUTH_INPUT_CLASS} pr-11`}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "signup-password-error" : "signup-password-hint"
            }
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
          />
          <PasswordToggle
            visible={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
          />
        </div>
        {errors.password ? (
          <FieldError id="signup-password-error">{errors.password}</FieldError>
        ) : (
          <p
            id="signup-password-hint"
            className={`flex items-center gap-1.5 text-xs transition-colors ${
              meetsMinLength ? "text-emerald-600" : "text-muted-foreground"
            }`}
          >
            <CircleCheck aria-hidden="true" className="size-3.5 shrink-0" />
            Use at least {MIN_PASSWORD_LENGTH} characters.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="signup-confirm-password" className={AUTH_LABEL_CLASS}>
          Confirm password
        </label>
        <div className="relative">
          <AuthFieldIcon icon={Lock} />
          <Input
            id="signup-confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            disabled={pending}
            required
            className={`${AUTH_INPUT_CLASS} pr-11`}
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={
              errors.confirmPassword ? "signup-confirm-error" : undefined
            }
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              clearFieldError("confirmPassword");
            }}
          />
          <PasswordToggle
            visible={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
          />
        </div>
        {errors.confirmPassword && (
          <FieldError id="signup-confirm-error">
            {errors.confirmPassword}
          </FieldError>
        )}
      </div>

      <div className="space-y-2">
        <AuthCheckbox
          checked={acceptedTerms}
          disabled={pending}
          invalid={Boolean(errors.terms)}
          describedBy={errors.terms ? "signup-terms-error" : undefined}
          onCheckedChange={(checked) => {
            setAcceptedTerms(checked);
            clearFieldError("terms");
          }}
        >
          I agree to the{" "}
          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-violet-700 underline-offset-4 hover:underline"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-violet-700 underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </AuthCheckbox>
        {errors.terms && (
          <FieldError id="signup-terms-error">{errors.terms}</FieldError>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className={AUTH_SUBMIT_CLASS}
        disabled={pending}
        aria-disabled={pending}
      >
        {pending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
        {pending ? "Creating account…" : "Create Account"}
        {!pending && <ArrowRight aria-hidden="true" />}
      </Button>

      <p className="border-t pt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-violet-700 underline-offset-4 hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}