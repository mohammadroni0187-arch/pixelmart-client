"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  Send,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  fetchMySellerApplication,
  STORE_NAME_MAX,
  STORE_NAME_MIN,
  submitSellerApplication,
  type SellerApplicationStatusResponse,
} from "@/lib/seller-application";

type LoadState =
  | { userId: string; status: "loading" }
  | { userId: string; status: "error"; message: string }
  | { userId: string; status: "ready"; data: SellerApplicationStatusResponse };

/** Result used when nobody is signed in — no request is made. */
const SIGNED_OUT: SellerApplicationStatusResponse = {
  success: true,
  isSeller: false,
  hasPendingApplication: false,
  application: null,
};

/**
 * Interactive half of the "Become a Seller" page: shows the applicant's
 * current status (none / pending / rejected / already a seller) and, when
 * applying is possible, the application form.
 *
 * The server is the authority: it re-validates role, field lengths and the
 * one-pending-application rule on every submit, so this component only does
 * friendly pre-validation for immediate feedback.
 *
 * `state` is keyed on the signed-in user id: a payload stored for a different
 * user (or the initial placeholder) no longer matches, which renders the
 * loading frame while the effect refetches. Every `setState` therefore runs
 * inside an async callback, never synchronously in an effect body.
 */
export function SellerApplicationPanel() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user ?? null;
  // Keyed on the id (a primitive) so the effect does not re-run whenever the
  // session object identity changes on re-render.
  const userId = user?.id ?? null;

  const [state, setState] = useState<LoadState>({
    userId: "",
    status: "loading",
  });
  const [attempt, setAttempt] = useState(0);
  const [storeName, setStoreName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    storeName?: string;
    description?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (sessionPending || !userId) return;

    const controller = new AbortController();

    fetchMySellerApplication(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ userId, status: "ready", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          userId,
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Failed to load your application status.",
        });
      });

    return () => controller.abort();
  }, [sessionPending, userId, attempt]);

  // Signed-out visitors get the "sign in to apply" frame without a request;
  // a payload for a different user (or none yet) reads as loading.
  const view: LoadState = !sessionPending && !userId
    ? { userId: "", status: "ready", data: SIGNED_OUT }
    : state.userId === (userId ?? "")
      ? state
      : { userId: userId ?? "", status: "loading" };

  const validate = () => {
    const errors: { storeName?: string; description?: string } = {};
    const trimmedName = storeName.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < STORE_NAME_MIN || trimmedName.length > STORE_NAME_MAX) {
      errors.storeName = `Store name must be ${STORE_NAME_MIN}–${STORE_NAME_MAX} characters.`;
    }
    if (
      trimmedDescription.length < DESCRIPTION_MIN ||
      trimmedDescription.length > DESCRIPTION_MAX
    ) {
      errors.description = `Description must be ${DESCRIPTION_MIN}–${DESCRIPTION_MAX} characters.`;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    const toastId = toast.loading("Submitting your application…");
    try {
      await submitSellerApplication({ storeName, description });
      setSubmitted(true);
      setStoreName("");
      setDescription("");
      toast.success(
        "Application submitted — we'll review it shortly.",
        { id: toastId }
      );
      // Bumping the attempt refetches the status from the server, which also
      // flips the frame to "application under review".
      setAttempt((value) => value + 1);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your application.";
      toast.error(message, { id: toastId });
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Loading frame -------------------------------------------------------
  if (sessionPending || view.status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading application status"
        className="rounded-2xl border bg-card p-6"
      >
        <Skeleton className="h-6 w-56" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-3/4" />
        <Skeleton className="mt-6 h-11 w-full rounded-xl" />
      </div>
    );
  }

  // --- Signed out ----------------------------------------------------------
  if (!user) {
    const next = encodeURIComponent("/become-a-seller");
    return (
      <div className="rounded-2xl border bg-card p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
          <Lock aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          Sign in to apply
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Seller applications are tied to your PixelMart account so we can
          review them and notify you of the decision. It&apos;s free to create
          one.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/login?redirect=${next}`}
            className={buttonVariants({ variant: "default", className: "gap-2" })}
          >
            Sign in
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href={`/signup?redirect=${next}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Create free account
          </Link>
        </div>
      </div>
    );
  }

  // --- Load error ----------------------------------------------------------
  if (view.status === "error") {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="text-xl font-semibold tracking-tight">
          Couldn&apos;t load your application
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{view.message}</p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setAttempt((value) => value + 1)}
        >
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  const { data } = view;

  // --- Already a seller ----------------------------------------------------
  if (data.isSeller || user.role === "seller") {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          You&apos;re already a seller
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your application was approved. Head to your Seller Dashboard to manage
          products, track sales and read customer reviews.
        </p>
        <div className="mt-5">
          <Link
            href="/seller"
            className={buttonVariants({ variant: "default", className: "gap-2" })}
          >
            Open Seller Dashboard
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // --- Not a buyer (admin) -------------------------------------------------
  if (user.role !== "buyer") {
    return (
      <div className="rounded-2xl border bg-card p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
          <Info aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          Applications are for buyer accounts
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your account already has elevated permissions, so it can&apos;t submit
          a seller application. Sign in with a buyer account to apply.
        </p>
      </div>
    );
  }

  // --- Pending application -------------------------------------------------
  if (data.hasPendingApplication || data.application?.status === "pending") {
    const application = data.application;
    return (
      <div className="rounded-2xl border bg-card p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <Clock aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          Application under review
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          We received your application
          {application?.storeName ? (
            <>
              {" "}
              for <span className="font-medium text-foreground">{application.storeName}</span>
            </>
          ) : null}
          . Our team reviews every application — you&apos;ll see the decision
          here as soon as it&apos;s made.
        </p>
        {application?.createdAt && (
          <p className="mt-3 text-xs text-muted-foreground">
            Submitted{" "}
            {new Date(application.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        )}
        <div className="mt-5 rounded-xl border bg-muted/30 p-3.5 text-sm text-muted-foreground">
          While you wait, you can keep browsing the marketplace or start
          drafting your first product once you&apos;re approved.
        </div>
      </div>
    );
  }

  // --- Rejected: show the reason and allow re-applying ---------------------
  const rejection = data.application?.rejectionReason ?? null;

  return (
    <div className="rounded-2xl border bg-card p-6">
      {submitted && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>Application submitted — we&apos;ll review it shortly.</span>
        </div>
      )}

      {rejection && !submitted && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
        >
          <XCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-destructive"
          />
          <div>
            <p className="font-medium text-destructive">
              Your previous application was not approved
            </p>
            <p className="mt-1 text-muted-foreground">{rejection}</p>
          </div>
        </div>
      )}

      <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
        <Store aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mt-4 text-xl font-semibold tracking-tight">
        {rejection && !submitted ? "Apply again" : "Apply to become a seller"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Tell us what you plan to sell. Applications are reviewed by a human —
        usually within two business days — and every decision comes with a
        reason.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="storeName"
            className="text-sm leading-none font-medium text-foreground"
          >
            Store name
          </label>
          <Input
            id="storeName"
            name="storeName"
            type="text"
            value={storeName}
            onChange={(event) => setStoreName(event.target.value)}
            placeholder="e.g. Northlight Studio"
            minLength={STORE_NAME_MIN}
            maxLength={STORE_NAME_MAX}
            aria-invalid={fieldErrors.storeName ? true : undefined}
            aria-describedby={
              fieldErrors.storeName ? "storeName-error" : "storeName-hint"
            }
            required
          />
          <p id="storeName-hint" className="text-xs text-muted-foreground">
            {storeName.trim().length}/{STORE_NAME_MAX} characters
          </p>
          {fieldErrors.storeName && (
            <p id="storeName-error" className="text-sm text-destructive">
              {fieldErrors.storeName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="description"
            className="text-sm leading-none font-medium text-foreground"
          >
            What will you sell?
          </label>
          <Textarea
            id="description"
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the products you plan to list — templates, graphics, source code, documents…"
            minLength={DESCRIPTION_MIN}
            maxLength={DESCRIPTION_MAX}
            rows={6}
            aria-invalid={fieldErrors.description ? true : undefined}
            aria-describedby={
              fieldErrors.description ? "description-error" : "description-hint"
            }
            required
          />
          <p id="description-hint" className="text-xs text-muted-foreground">
            {description.trim().length}/{DESCRIPTION_MAX} characters (minimum{" "}
            {DESCRIPTION_MIN})
          </p>
          {fieldErrors.description && (
            <p id="description-error" className="text-sm text-destructive">
              {fieldErrors.description}
            </p>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <XCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{formError}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-11 gap-2"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <Send aria-hidden="true" />
              Submit application
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
