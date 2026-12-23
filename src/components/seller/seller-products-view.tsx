"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/products/product-image";
import { SellerErrorPanel } from "@/components/seller/seller-shell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import { isAbortError } from "@/lib/products";
import {
  deleteSellerProduct,
  fetchSellerProducts,
  SellerAuthError,
  SellerForbiddenError,
  type SellerProduct,
  type SellerProductStatus,
  type SellerProductsResponse,
} from "@/lib/seller";

const PAGE_SIZE = 7;

const STATUS_FILTERS: ReadonlyArray<{
  value: "" | SellerProductStatus;
  label: string;
}> = [
  { value: "", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

type ProductsResult =
  | { key: string; status: "success"; data: SellerProductsResponse }
  | { key: string; status: "error"; error: string };

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ProductStatusBadge({ status }: { status: string }) {
  if (status === "approved") {
    return (
      <Badge
        variant="outline"
        className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      >
        <CheckCircle2 aria-hidden="true" />
        Approved
      </Badge>
    );
  }

  if (status === "pending") {
    return (
      <Badge
        variant="outline"
        className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
      >
        <Clock3 aria-hidden="true" />
        Pending review
      </Badge>
    );
  }

  if (status === "rejected") {
    return (
      <Badge
        variant="outline"
        className="border-destructive/30 bg-destructive/10 text-destructive"
      >
        <XCircle aria-hidden="true" />
        Rejected
      </Badge>
    );
  }

  return <Badge variant="outline">{status}</Badge>;
}

function ProductsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading products" className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1 space-y-2.5">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-5 w-56 max-w-full" />
              <Skeleton className="h-4 w-full max-w-lg" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-7 w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SellerProductsView() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | SellerProductStatus>("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ProductsResult | null>(null);

  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loginRedirect = `/login?redirect=${encodeURIComponent("/seller/products")}`;

  const currentKey = user
    ? `${user.id}::${search}::${statusFilter}::${page}::${attempt}`
    : null;

  // Debounce typing before querying the backend.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;

    const timer = setTimeout(() => {
      setSearch(trimmed);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, search]);

  useEffect(() => {
    if (!user || !currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchSellerProducts(
      {
        search: search || undefined,
        status: statusFilter || undefined,
        page,
        limit: PAGE_SIZE,
      },
      controller.signal
    )
      .then((data) => {
        if (!active) return;
        // If a deletion emptied the last page, step back to a valid page.
        if (
          data.products.length === 0 &&
          data.pagination.total > 0 &&
          page > data.pagination.totalPages
        ) {
          setPage(Math.max(1, data.pagination.totalPages));
          return;
        }
        setResult({ key: currentKey, status: "success", data });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof SellerAuthError) {
          router.replace(loginRedirect);
          return;
        }
        setResult({
          key: currentKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Something went wrong while loading your products.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, currentKey, search, statusFilter, page, router, loginRedirect]);

  const handleDelete = async (product: SellerProduct) => {
    if (deletingId) return;

    setDeletingId(product._id);
    setActionError(null);
    setSuccessMessage(null);
    const toastId = toast.loading(`Deleting "${product.title}"…`);

    try {
      const message = await deleteSellerProduct(product._id);
      setConfirmingId(null);
      setSuccessMessage(message);
      toast.success(message, { id: toastId });
      setAttempt((value) => value + 1);
    } catch (cause) {
      const errorMessage =
        cause instanceof Error ? cause.message : "Could not delete this product.";
      toast.error(errorMessage, { id: toastId });
      if (cause instanceof SellerAuthError) {
        router.replace(loginRedirect);
        return;
      }
      if (cause instanceof SellerForbiddenError) {
        setActionError(cause.message);
        return;
      }
      setActionError(errorMessage);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const hasActiveFilters = search !== "" || statusFilter !== "";

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setPage(1);
  };

  const loading = result === null || result.key !== currentKey;
  const activeResult = result?.key === currentKey ? result : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative w-full lg:max-w-sm"
        >
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search your products…"
            aria-label="Search your products"
            className="h-10 pl-9"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by product status"
            className="flex flex-wrap gap-1.5"
          >
            {STATUS_FILTERS.map((option) => (
              <Button
                key={option.value || "all"}
                type="button"
                size="sm"
                variant={statusFilter === option.value ? "default" : "outline"}
                aria-pressed={statusFilter === option.value}
                onClick={() => {
                  setStatusFilter(option.value);
                  setPage(1);
                }}
              >
                {option.label}
              </Button>
            ))}
          </div>

          <Link
            href="/seller/products/new"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className: "gap-1.5",
            })}
          >
            <Plus aria-hidden="true" />
            Add new product
          </Link>
        </div>
      </div>

      {successMessage && (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"
        >
          {successMessage}
        </p>
      )}

      {actionError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {actionError}
        </p>
      )}

      {activeResult?.status === "error" ? (
        <SellerErrorPanel
          title="Couldn't load your products"
          message={activeResult.error}
          onRetry={() => setAttempt((value) => value + 1)}
        />
      ) : loading || activeResult?.status !== "success" ? (
        <ProductsSkeleton />
      ) : activeResult.data.products.length === 0 ? (
        <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Package aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-4 text-xl font-semibold">
            {hasActiveFilters ? "No products match your filters" : "No products yet"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try a different search term or status filter."
              : "Upload your first digital product to submit it for admin review."}
          </p>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          ) : (
            <Link
              href="/seller/products/new"
              className={buttonVariants({ variant: "default", className: "mt-5" })}
            >
              <Plus aria-hidden="true" />
              Add your first product
            </Link>
          )}
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {activeResult.data.products.map((product) => {
              const createdLabel = formatCartDate(product.createdAt);
              const isConfirming = confirmingId === product._id;
              const isDeleting = deletingId === product._id;

              return (
                <li
                  key={product._id}
                  className="rounded-2xl border bg-card p-5 shadow-xs"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <ProductImage
                        variant="compact"
                        image={product.image}
                        category={product.category}
                        alt={`${product.title} thumbnail`}
                        decorative
                        className="size-16 rounded-xl text-lg"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <ProductStatusBadge status={product.status} />
                          <Badge variant="secondary">{product.category}</Badge>
                        </div>

                        <h2 className="text-base font-semibold">{product.title}</h2>
                        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                          {product.description}
                        </p>

                        {product.status === "rejected" &&
                          product.rejectionReason && (
                            <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                              Rejection reason: {product.rejectionReason}
                            </p>
                          )}

                        <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs text-muted-foreground">
                          {createdLabel && <span>Created {createdLabel}</span>}
                          <span>
                            {product.totalSales}{" "}
                            {product.totalSales === 1 ? "sale" : "sales"}
                          </span>
                          <span>
                            Earnings{" "}
                            {formatCartPrice(
                              product.sellerEarnings,
                              product.currency
                            )}
                          </span>
                          {product.file && (
                            <span className="inline-flex items-center gap-1">
                              <FileText aria-hidden="true" className="size-3.5" />
                              {product.file.name} (
                              {formatFileSize(product.file.size)})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-3 sm:items-end">
                      <span className="text-lg font-semibold tabular-nums">
                        {formatCartPrice(product.price, product.currency)}
                      </span>

                      {isConfirming ? (
                        <div className="flex flex-col gap-2 sm:items-end">
                          <p className="text-xs text-muted-foreground">
                            Delete this product permanently?
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              disabled={deletingId !== null}
                              onClick={() => handleDelete(product)}
                            >
                              {isDeleting ? (
                                <LoaderCircle
                                  aria-hidden="true"
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 aria-hidden="true" />
                              )}
                              {isDeleting ? "Deleting…" : "Confirm delete"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={deletingId !== null}
                              onClick={() => setConfirmingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/seller/products/${encodeURIComponent(product._id)}/edit`}
                            className={buttonVariants({
                              variant: "outline",
                              size: "sm",
                              className: "gap-1.5",
                            })}
                          >
                            <Pencil aria-hidden="true" />
                            Edit
                          </Link>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setConfirmingId(product._id);
                              setActionError(null);
                              setSuccessMessage(null);
                            }}
                          >
                            <Trash2 aria-hidden="true" />
                            Delete
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {activeResult.data.pagination.totalPages > 1 && (
            <nav
              aria-label="Products pagination"
              className="flex items-center justify-between gap-4 pt-1"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeResult.data.pagination.page <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {activeResult.data.pagination.page} of{" "}
                {activeResult.data.pagination.totalPages} ·{" "}
                {activeResult.data.pagination.total} products
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={
                  activeResult.data.pagination.page >=
                  activeResult.data.pagination.totalPages
                }
                onClick={() => setPage((value) => value + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
