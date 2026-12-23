"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-ui";
import {
  DashboardErrorPanel,
  DashboardNotice,
} from "@/components/dashboard/dashboard-shell";
import {
  AdminAuthError,
  AdminForbiddenError,
  approveSellerApplication,
  fetchPendingSellerApplications,
  rejectSellerApplication,
  type AdminSellerApplication,
} from "@/lib/admin";
import { authClient } from "@/lib/auth-client";
import { formatCartDate } from "@/lib/cart";
import { isAbortError } from "@/lib/products";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent(
  "/admin/seller-applications"
)}`;
const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

type ApplicationsResult =
  | { key: string; status: "success"; applications: AdminSellerApplication[] }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

type Feedback = { tone: "success" | "error"; text: string };

function ApplicationsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading seller applications"
      className="space-y-4"
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          className="space-y-3 rounded-2xl border bg-card p-5 sm:p-6"
        >
          <div className="flex gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-32 rounded-full" />
          </div>
          <Skeleton className="h-5 w-56 max-w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-8 w-44 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function AdminSellerApplicationsView() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isAdmin = user?.role === "admin";

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ApplicationsResult | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState<{
    id: string;
    action: "approve" | "reject";
  } | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const currentKey =
    user && isAdmin ? `${user.id}::admin-applications::${attempt}` : null;

  useEffect(() => {
    if (!currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchPendingSellerApplications(controller.signal)
      .then((data) => {
        if (!active) return;
        setResult({
          key: currentKey,
          status: "success",
          applications: data.applications,
        });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;

        if (cause instanceof AdminAuthError) {
          router.replace(LOGIN_REDIRECT);
          return;
        }

        if (cause instanceof AdminForbiddenError) {
          setResult({
            key: currentKey,
            status: "forbidden",
            error: cause.message,
          });
          return;
        }

        setResult({
          key: currentKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Something went wrong while loading seller applications.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [currentKey, router]);

  const refreshList = () => {
    setFeedback(null);
    setFormError(null);
    setRejectingId(null);
    setReason("");
    setAttempt((value) => value + 1);
  };

  const handleApprove = async (application: AdminSellerApplication) => {
    if (busy) return;

    setBusy({ id: application._id, action: "approve" });
    setFeedback(null);
    setFormError(null);
    const toastId = toast.loading(
      `Approving "${application.storeName}"…`
    );

    try {
      const message = await approveSellerApplication(application._id);
      setFeedback({
        tone: "success",
        text: `"${application.storeName}" — ${message}`,
      });
      toast.success(`"${application.storeName}" — ${message}`, { id: toastId });
      setRejectingId(null);
      setReason("");
      setAttempt((value) => value + 1);
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not approve this seller application. Please try again.";
      toast.error(errorMessage, { id: toastId });
      if (cause instanceof AdminAuthError) {
        router.replace(LOGIN_REDIRECT);
        return;
      }
      setFeedback({
        tone: "error",
        text: errorMessage,
      });
    } finally {
      setBusy(null);
    }
  };

  const toggleRejectForm = (applicationId: string) => {
    if (busy) return;
    setFeedback(null);
    setFormError(null);

    if (rejectingId === applicationId) {
      setRejectingId(null);
      setReason("");
      return;
    }

    setRejectingId(applicationId);
    setReason("");
  };

  const handleReject = async (
    event: FormEvent<HTMLFormElement>,
    application: AdminSellerApplication
  ) => {
    event.preventDefault();
    if (busy) return;

    const trimmed = reason.trim();
    if (
      trimmed.length < MIN_REASON_LENGTH ||
      trimmed.length > MAX_REASON_LENGTH
    ) {
      setFormError("Rejection reason must be between 5 and 500 characters.");
      return;
    }

    setBusy({ id: application._id, action: "reject" });
    setFormError(null);
    setFeedback(null);
    const toastId = toast.loading(
      `Rejecting "${application.storeName}"…`
    );

    try {
      const message = await rejectSellerApplication(
        application._id,
        trimmed
      );
      setFeedback({
        tone: "success",
        text: `"${application.storeName}" — ${message}`,
      });
      toast.success(`"${application.storeName}" — ${message}`, { id: toastId });
      setRejectingId(null);
      setReason("");
      setAttempt((value) => value + 1);
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not reject this seller application. Please try again.";
      toast.error(errorMessage, { id: toastId });
      if (cause instanceof AdminAuthError) {
        router.replace(LOGIN_REDIRECT);
        return;
      }
      setFormError(errorMessage);
    } finally {
      setBusy(null);
    }
  };

  if (!user || !isAdmin) {
    return <ApplicationsSkeleton />;
  }

  if (result === null || result.key !== currentKey) {
    return <ApplicationsSkeleton />;
  }

  if (result.status === "forbidden") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <ShieldAlert
          aria-hidden="true"
          className="mx-auto size-8 text-muted-foreground"
        />
        <h2 className="mt-4 text-xl font-semibold">Admin access only</h2>
        <p className="mt-2 text-sm text-muted-foreground">{result.error}</p>
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load seller applications"
        message={result.error}
        onRetry={refreshList}
      />
    );
  }

  const applications = result.applications;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {applications.length}
          </span>{" "}
          {applications.length === 1
            ? "application is waiting for review."
            : "applications are waiting for review."}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy !== null}
          onClick={refreshList}
        >
          <RefreshCw aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {feedback && (
        <DashboardNotice tone={feedback.tone}>
          <p>{feedback.text}</p>
        </DashboardNotice>
      )}

      {applications.length === 0 ? (
        <DashboardEmptyState
          icon={UserCheck}
          title="No pending seller applications"
          description="Buyer applications requesting a seller account will appear here. Approving an application upgrades that buyer's role to seller."
        />
      ) : (
        <ul className="space-y-4">
          {applications.map((application) => {
            const rejectOpen = rejectingId === application._id;
            const approving =
              busy !== null &&
              busy.id === application._id &&
              busy.action === "approve";
            const rejecting =
              busy !== null &&
              busy.id === application._id &&
              busy.action === "reject";
            const appliedLabel = formatCartDate(
              application.createdAt ?? application.updatedAt ?? ""
            );
            const reasonLength = reason.trim().length;
            const textareaId = `application-reject-reason-${application._id}`;
            const errorId = `application-reject-error-${application._id}`;

            return (
              <li key={application._id}>
                <article className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
                  <div className="min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      >
                        Pending review
                      </Badge>
                      <Badge variant="secondary">Seller application</Badge>
                    </div>
                    <h3 className="text-base font-semibold leading-snug break-words">
                      {application.storeName}
                    </h3>
                    <p className="text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                      {application.description}
                    </p>
                    <dl className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <dt>Applicant</dt>
                        <dd className="font-medium text-foreground">
                          {application.name}
                        </dd>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <dt>Email</dt>
                        <dd className="break-all">{application.email}</dd>
                      </div>
                      {appliedLabel && (
                        <div className="flex items-center gap-1.5">
                          <dt>Applied</dt>
                          <dd>{appliedLabel}</dd>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <dt>User ID</dt>
                        <dd className="font-mono">{application.userId}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy !== null}
                      onClick={() => void handleApprove(application)}
                    >
                      {approving ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="animate-spin"
                        />
                      ) : (
                        <Check aria-hidden="true" />
                      )}
                      {approving ? "Approving…" : "Approve"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={busy !== null}
                      aria-expanded={rejectOpen}
                      onClick={() => toggleRejectForm(application._id)}
                    >
                      <X aria-hidden="true" />
                      {rejectOpen ? "Cancel rejection" : "Reject"}
                    </Button>
                  </div>

                  {rejectOpen && (
                    <form
                      className="mt-4 space-y-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4"
                      onSubmit={(event) =>
                        void handleReject(event, application)
                      }
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor={textareaId}
                          className="text-sm font-medium"
                        >
                          Rejection reason
                        </label>
                        <Textarea
                          id={textareaId}
                          name="reason"
                          value={reason}
                          onChange={(event) => {
                            setReason(event.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Explain why this seller application is being rejected (5–500 characters)."
                          maxLength={MAX_REASON_LENGTH}
                          disabled={rejecting}
                          required
                          aria-invalid={formError ? true : undefined}
                          aria-describedby={formError ? errorId : undefined}
                        />
                        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                          <span>Required: 5–500 characters.</span>
                          <span className="tabular-nums">
                            {reasonLength}/{MAX_REASON_LENGTH}
                          </span>
                        </div>
                      </div>

                      {formError && (
                        <p
                          id={errorId}
                          role="alert"
                          className="rounded-lg border border-destructive/30 bg-background px-3 py-2 text-sm text-destructive"
                        >
                          {formError}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="submit"
                          size="sm"
                          variant="destructive"
                          disabled={busy !== null}
                        >
                          {rejecting ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          ) : (
                            <X aria-hidden="true" />
                          )}
                          {rejecting ? "Rejecting…" : "Confirm rejection"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={rejecting}
                          onClick={() => {
                            setRejectingId(null);
                            setReason("");
                            setFormError(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
