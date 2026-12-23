"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Check,
  LoaderCircle,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/products/product-image";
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
  archiveAdminProduct,
  approvePendingProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  rejectPendingProduct,
  type AdminProductStatus,
  type AdminPendingProduct,
} from "@/lib/admin";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent(
  "/admin/products"
)}`;
const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

type ProductsResult =
  | { key: string; status: "success"; products: AdminPendingProduct[] }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

type Feedback = { tone: "success" | "error"; text: string };
const PRODUCT_STATUSES: AdminProductStatus[] = [
  "pending",
  "approved",
  "rejected",
  "archived",
];

function PendingProductsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="space-y-4"
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          className="space-y-3 rounded-2xl border bg-card p-5 sm:p-6"
        >
          <div className="flex gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <Skeleton className="h-5 w-56 max-w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-8 w-44 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function AdminPendingProductsView() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isAdmin = user?.role === "admin";

  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<AdminProductStatus>("pending");
  const [result, setResult] = useState<ProductsResult | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState<{
    id: string;
    action: "approve" | "reject" | "archive" | "delete";
  } | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const currentKey =
    user && isAdmin ? `${user.id}::admin-products::${status}::${attempt}` : null;

  useEffect(() => {
    if (!currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchAdminProducts(status, controller.signal)
      .then((data) => {
        if (!active) return;
        setResult({
          key: currentKey,
          status: "success",
          products: data.products,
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
              : "Something went wrong while loading pending products.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };

  }, [currentKey, router, status]);

  const refreshList = () => {
    setFeedback(null);
    setFormError(null);
    setRejectingId(null);
    setReason("");
    setAttempt((value) => value + 1);
  };

  const handleApprove = async (product: AdminPendingProduct) => {
    if (busy) return;

    setBusy({ id: product._id, action: "approve" });
    setFeedback(null);
    setFormError(null);
    const toastId = toast.loading(`Approving "${product.title}"…`);

    try {
      const message = await approvePendingProduct(product._id);
      setFeedback({
        tone: "success",
        text: `"${product.title}" — ${message}`,
      });
      toast.success(`"${product.title}" — ${message}`, { id: toastId });
      setRejectingId(null);
      setReason("");
      setAttempt((value) => value + 1);
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not approve this product. Please try again.";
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

  const toggleRejectForm = (productId: string) => {
    if (busy) return;
    setFeedback(null);
    setFormError(null);

    if (rejectingId === productId) {
      setRejectingId(null);
      setReason("");
      return;
    }

    setRejectingId(productId);
    setReason("");
  };

  const handleReject = async (
    event: FormEvent<HTMLFormElement>,
    product: AdminPendingProduct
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

    setBusy({ id: product._id, action: "reject" });
    setFormError(null);
    setFeedback(null);
    const toastId = toast.loading(`Rejecting "${product.title}"…`);

    try {
      const message = await rejectPendingProduct(product._id, trimmed);
      setFeedback({
        tone: "success",
        text: `"${product.title}" — ${message}`,
      });
      toast.success(`"${product.title}" — ${message}`, { id: toastId });
      setRejectingId(null);
      setReason("");
      setAttempt((value) => value + 1);
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not reject this product. Please try again.";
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

  const runModerationAction = async (
    product: AdminPendingProduct,
    action: "archive" | "delete"
  ) => {
    if (busy) return;
    if (
      action === "delete" &&
      !window.confirm(
        `Permanently delete "${product.title}"? Products with paid or pending orders cannot be deleted.`
      )
    ) {
      return;
    }

    setBusy({ id: product._id, action });
    setFeedback(null);
    const toastId = toast.loading(
      action === "archive"
        ? `Archiving "${product.title}"…`
        : `Deleting "${product.title}"…`
    );
    try {
      const message =
        action === "archive"
          ? await archiveAdminProduct(product._id)
          : await deleteAdminProduct(product._id);
      setFeedback({ tone: "success", text: `"${product.title}" — ${message}` });
      toast.success(`"${product.title}" — ${message}`, { id: toastId });
      setAttempt((value) => value + 1);
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : `Could not ${action} this product.`;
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

  if (!user || !isAdmin) {
    return <PendingProductsSkeleton />;
  }

  if (result === null || result.key !== currentKey) {
    return <PendingProductsSkeleton />;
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
        title={`Couldn't load ${status} products`}
        message={result.error}
        onRetry={refreshList}
      />
    );
  }

  const products = result.products;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="admin-product-status" className="text-sm font-medium">Status</label>
          <select
            id="admin-product-status"
            value={status}
            disabled={busy !== null}
            onChange={(event) => {
              const selected = PRODUCT_STATUSES.find(
                (value) => value === event.target.value
              );
              if (!selected) return;
              setStatus(selected);
              setResult(null);
              setFeedback(null);
              setAttempt((value) => value + 1);
            }}
            className="h-9 rounded-lg border bg-background px-3 text-sm"
          >
            {PRODUCT_STATUSES.map((value) => (
              <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>
            ))}
          </select>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{products.length}</span>{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
        </div>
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

      {products.length === 0 ? (
        <DashboardEmptyState
          icon={PackageCheck}
          title={`No ${status} products`}
          description={
            status === "pending"
              ? "New product submissions waiting for approval will appear here."
              : `Products with ${status} status will appear here.`
          }
        />
      ) : (
        <ul className="space-y-4">
          {products.map((product) => {
            const rejectOpen = rejectingId === product._id;
            const approving =
              busy !== null &&
              busy.id === product._id &&
              busy.action === "approve";
            const rejecting =
              busy !== null &&
              busy.id === product._id &&
              busy.action === "reject";
            const createdLabel = formatCartDate(
              product.createdAt ?? product.updatedAt ?? ""
            );
            const reasonLength = reason.trim().length;
            const textareaId = `reject-reason-${product._id}`;
            const errorId = `reject-error-${product._id}`;

            return (
              <li key={product._id}>
                <article className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <ProductImage
                        variant="compact"
                        image={product.image}
                        category={product.category}
                        alt={`${product.title} thumbnail`}
                        decorative
                        className="size-16 rounded-xl text-lg"
                      />
                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          >
                            {product.status}
                          </Badge>
                          <Badge variant="secondary">{product.category}</Badge>
                        </div>
                        <h3 className="text-base font-semibold leading-snug break-words">
                          {product.title}
                        </h3>
                        <p className="text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                          {product.description}
                        </p>
                        {product.tags && product.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {product.tags.map((tag) => (
                              <Badge key={tag} variant="outline">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <dl className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <dt>Price</dt>
                            <dd className="font-semibold text-foreground tabular-nums">
                              {formatCartPrice(
                                product.price,
                                product.currency || "USD"
                              )}
                            </dd>
                          </div>
                          {createdLabel && (
                            <div className="flex items-center gap-1.5">
                              <dt>Submitted</dt>
                              <dd>{createdLabel}</dd>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5">
                            <dt>Seller</dt>
                            <dd className="font-mono">{product.sellerId}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                    {status === "pending" && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={busy !== null}
                        onClick={() => void handleApprove(product)}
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
                    )}
                    {status === "pending" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={busy !== null}
                        aria-expanded={rejectOpen}
                        onClick={() => toggleRejectForm(product._id)}
                      >
                        <X aria-hidden="true" />
                        {rejectOpen ? "Cancel rejection" : "Reject"}
                      </Button>
                    )}
                    {status !== "archived" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busy !== null}
                        onClick={() => void runModerationAction(product, "archive")}
                      >
                        {busy?.id === product._id && busy.action === "archive" ? (
                          <LoaderCircle aria-hidden="true" className="animate-spin" />
                        ) : (
                          <Archive aria-hidden="true" />
                        )}
                        {busy?.id === product._id && busy.action === "archive"
                          ? "Archiving…"
                          : "Archive"}
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={busy !== null}
                      onClick={() => void runModerationAction(product, "delete")}
                    >
                      {busy?.id === product._id && busy.action === "delete" ? (
                        <LoaderCircle aria-hidden="true" className="animate-spin" />
                      ) : (
                        <Trash2 aria-hidden="true" />
                      )}
                      {busy?.id === product._id && busy.action === "delete"
                        ? "Deleting…"
                        : "Delete"}
                    </Button>
                  </div>

                  {rejectOpen && (
                    <form
                      className="mt-4 space-y-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4"
                      onSubmit={(event) => void handleReject(event, product)}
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
                          placeholder="Explain why this product is being rejected (5–500 characters)."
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
