"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  CircleCheck,
  Image as ImageIcon,
  LoaderCircle,
  Lock,
  Mail,
  Upload,
  User,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/ui/user-avatar";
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
  NETWORK_ERROR_MESSAGE,
} from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard";
import {
  IMAGE_FILE_ACCEPT,
  parseImageUrl,
  uploadImageFile,
  validateImageFile,
} from "@/lib/images";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * Password policy shared with pixelmart-server (`hooks.before` in
 * `src/config/auth.ts`). The server rejects anything below this bar, so the
 * form must use the exact same rules and error messages, in the same order:
 * required → minimum length → uppercase → lowercase.
 */
const MIN_PASSWORD_LENGTH = 6;
const PASSWORD_POLICY = {
  minLength: MIN_PASSWORD_LENGTH,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
} as const;

/** First failing password rule, using the server's exact wording. */
function passwordError(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < PASSWORD_POLICY.minLength) {
    return "Password must be at least 6 characters long.";
  }
  if (!PASSWORD_POLICY.hasUppercase.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!PASSWORD_POLICY.hasLowercase.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  return null;
}

type FieldName =
  | "name"
  | "email"
  | "photo"
  | "password"
  | "confirmPassword"
  | "terms";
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
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const busy = pending || photoUploading;
  const parsedPhoto = parseImageUrl(photoUrl);
  const previewImage = parsedPhoto.ok ? parsedPhoto.value : null;

  // Already signed-in visitors never see this form: send them straight to
  // their role dashboard. Covers hard reloads of /signup and the return from
  // Google's OAuth callback (which lands back on /signup).
  const { data: liveSession, isPending: sessionPending } = authClient.useSession();
  useEffect(() => {
    if (sessionPending || !liveSession?.user) return;
    router.replace(getDashboardPath(liveSession.user.role));
  }, [sessionPending, liveSession, router]);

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

    const photoResult = parseImageUrl(photoUrl);
    if (!photoResult.ok) {
      next.photo = photoResult.message;
    }

    const passwordProblem = passwordError(password);
    if (passwordProblem) {
      next.password = passwordProblem;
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

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so re-selecting the same file still fires `change`.
    event.target.value = "";
    if (!file || pending || photoUploading) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setErrors((previous) => ({ ...previous, photo: fileError }));
      return;
    }

    setPhotoUploading(true);
    clearFieldError("photo");
    try {
      const uploadedUrl = await uploadImageFile(file, "avatar");
      setPhotoUrl(uploadedUrl);
    } catch (cause) {
      setErrors((previous) => ({
        ...previous,
        photo:
          cause instanceof Error && cause.message
            ? cause.message
            : "Could not upload the image. Please try again.",
      }));
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setFormError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    const toastId = toast.loading("Creating your account...");
    try {
      const image = parseImageUrl(photoUrl);
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(image.ok && image.value ? { image: image.value } : {}),
      });

      if (error) {
        const message = authErrorMessage(
          error,
          "We couldn't create your account. Check your details and try again."
        );
        setFormError(message);
        toast.error(message, { id: toastId });
        setPending(false);
        return;
      }

      toast.success("Account created successfully.", { id: toastId });
      // Success: the server created the user and set a session cookie —
      // send the brand-new account to its role dashboard (every new account
      // starts as a buyer) and keep the button disabled during the transition.
      router.replace(getDashboardPath(data?.user?.role));
    } catch (cause) {
      const message =
        cause instanceof TypeError
          ? NETWORK_ERROR_MESSAGE
          : "Something went wrong while creating your account. Please try again.";
      setFormError(message);
      toast.error(message, { id: toastId });
      setPending(false);
    }
  };

  // Green hint only when every password rule passes (mirrors the server).
  const meetsMinLength =
    passwordError(password) === null;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={busy}
      className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-y-2"
    >
      {formError && (
        <div className="sm:col-span-2">
          <FormAlert>{formError}</FormAlert>
        </div>
      )}

      <div className="space-y-1.5">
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

      <div className="space-y-1.5">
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

      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="signup-photo" className={AUTH_LABEL_CLASS}>
          Profile photo{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <div className="flex items-center gap-3">
          <UserAvatar
            name={name.trim() || "New member"}
            image={previewImage}
            decorative
            className="size-12 text-sm"
          />
          <div className="relative min-w-0 flex-1">
            <AuthFieldIcon icon={ImageIcon} />
            <Input
              id="signup-photo"
              name="image"
              type="url"
              inputMode="url"
              autoComplete="photo"
              placeholder="https://example.com/photo.jpg"
              value={photoUrl}
              disabled={busy}
              className={AUTH_INPUT_CLASS}
              aria-invalid={errors.photo ? true : undefined}
              aria-describedby={
                errors.photo ? "signup-photo-error" : "signup-photo-hint"
              }
              onChange={(event) => {
                setPhotoUrl(event.target.value);
                clearFieldError("photo");
              }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={busy}
            onClick={() => photoInputRef.current?.click()}
          >
            {photoUploading ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Upload aria-hidden="true" />
            )}
            {photoUploading ? "Uploading…" : "Upload image"}
          </Button>
          {photoUrl.trim() !== "" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-lg"
              disabled={busy}
              onClick={() => {
                setPhotoUrl("");
                clearFieldError("photo");
              }}
            >
              <X aria-hidden="true" />
              Remove
            </Button>
          )}
          <input
            ref={photoInputRef}
            type="file"
            accept={IMAGE_FILE_ACCEPT}
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => void handlePhotoUpload(event)}
          />
        </div>
        {errors.photo ? (
          <FieldError id="signup-photo-error">{errors.photo}</FieldError>
        ) : (
          <p
            id="signup-photo-hint"
            className="text-xs leading-4 text-muted-foreground"
          >
            Image URL or JPG, PNG, WEBP or GIF up to 5 MB.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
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
            placeholder="At least 6 characters"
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
              meetsMinLength
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-muted-foreground"
            }`}
          >
            <CircleCheck aria-hidden="true" className="size-3.5 shrink-0" />
            At least 6 characters with an uppercase and a lowercase letter.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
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

      <div className="space-y-1.5 sm:col-span-2">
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
            className="font-medium text-violet-700 underline-offset-4 hover:underline dark:text-violet-300"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-violet-700 underline-offset-4 hover:underline dark:text-violet-300"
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
        className={`${AUTH_SUBMIT_CLASS} sm:col-span-2`}
        disabled={busy}
        aria-disabled={busy}
      >
        {pending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
        {pending
          ? "Creating account…"
          : photoUploading
            ? "Uploading photo…"
            : "Create Account"}
        {!busy && <ArrowRight aria-hidden="true" />}
      </Button>

      {/* Social sign-in renders only when the server has Google configured. */}
      <div className="space-y-3 border-t border-border pt-4 sm:col-span-2">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium text-muted-foreground">or</span>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </div>
        <GoogleSignInButton
          callbackURL="/signup"
          label="Sign up with Google"
        />
      </div>

      <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground sm:col-span-2">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-violet-700 underline-offset-4 hover:underline dark:text-violet-300"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}