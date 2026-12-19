"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "./product-card";
import {
  fetchProducts,
  isAbortError,
  type ProductsResponse,
} from "@/lib/products";

const PAGE_SIZE = 12;
const DEBOUNCE_MS = 350;

type FetchResult =
  | { key: string; status: "success"; data: ProductsResponse }
  | { key: string; status: "error"; error: string };

function requestKey(
  search: string,
  category: string,
  page: number,
  attempt: number
): string {
  return `${search}::${category}::${page}::${attempt}`;
}

function mergeCategories(previous: string[], incoming: string[]): string[] {
  const merged = new Set(previous);
  for (const value of incoming) {
    const trimmed = value.trim();
    if (trimmed) merged.add(trimmed);
  }
  return Array.from(merged).sort((a, b) => a.localeCompare(b));
}

const ProductGridSkeleton = () => (
  <div
    role="status"
    aria-label="Loading products"
    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
  >
    <span className="sr-only">Loading products…</span>
    {Array.from({ length: 8 }, (_, index) => (
      <div
        key={index}
        className="space-y-3 rounded-xl p-4 ring-1 ring-foreground/10"
      >
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="size-10 rounded-lg" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    ))}
  </div>
);

const ProductList = () => {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);

  // Settled request result, keyed by the request it belongs to. Loading and
  // error states are derived from it, so effects never call setState directly.
  const [result, setResult] = useState<FetchResult | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const listRef = useRef<HTMLDivElement>(null);
  const previousPageRef = useRef(1);

  const currentKey = requestKey(search, category, page, attempt);

  // Debounce the search input before it hits the API.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query]);

  // Fetch approved products from the public API.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const key = requestKey(search, category, page, attempt);

    fetchProducts(
      { search, category, page, limit: PAGE_SIZE },
      controller.signal
    )
      .then((response) => {
        if (!active) return;
        setResult({ key, status: "success", data: response });
        setCategories((previous) =>
          mergeCategories(
            previous,
            response.products.map((product) => product.category)
          )
        );
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        setResult({
          key,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Something went wrong while loading products.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [search, category, page, attempt]);

  // Bring the user back to the top of the grid when they change pages.
  useEffect(() => {
    if (previousPageRef.current !== page) {
      previousPageRef.current = page;
      listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [page]);

  const loading = result === null || result.key !== currentKey;
  const currentData =
    result !== null &&
    result.key === currentKey &&
    result.status === "success"
      ? result.data
      : null;
  const currentError =
    result !== null &&
    result.key === currentKey &&
    result.status === "error"
      ? result.error
      : null;
  // Last successful payload — kept visible (dimmed) while a new request runs.
  const staleData =
    result !== null && result.status === "success" ? result.data : null;

  const displayData = currentData ?? staleData;
  const products = displayData?.products ?? [];
  const pagination = displayData?.pagination;

  const hasActiveFilters = search !== "" || category !== "";
  const showError = currentError !== null && !loading;
  const showSkeleton = loading && staleData === null;
  const showEmpty =
    !loading && currentError === null && (currentData?.products.length ?? 0) === 0;

  const selectCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setSearch("");
    setCategory("");
    setPage(1);
  };

  return (
    <div ref={listRef} className="scroll-mt-24 space-y-5">
      {/* Search + result count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products, tags…"
            aria-label="Search products"
            className="h-9 pl-8 pr-9"
          />
          {query !== "" && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2"
              onClick={() => setQuery("")}
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>

        {pagination && !showError && (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {pagination.total} product{pagination.total === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {/* Category filters — options are derived from the products the API returns */}
      <div
        id="categories"
        className="flex scroll-mt-24 flex-wrap items-center gap-2"
      >
        <span className="mr-1 text-sm font-medium text-muted-foreground">
          Category
        </span>
        <Button
          variant={category === "" ? "default" : "outline"}
          size="sm"
          aria-pressed={category === ""}
          onClick={() => selectCategory("")}
        >
          All
        </Button>
        {categories.map((value) => (
          <Button
            key={value}
            variant={category === value ? "default" : "outline"}
            size="sm"
            aria-pressed={category === value}
            className="max-w-44 truncate"
            onClick={() => selectCategory(value)}
          >
            {value}
          </Button>
        ))}
      </div>

      {showError ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h3 className="font-semibold">Couldn&apos;t load products</h3>
            <p className="mt-1 text-sm text-muted-foreground">{currentError}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setAttempt((value) => value + 1)}
          >
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : showSkeleton ? (
        <ProductGridSkeleton />
      ) : showEmpty ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border bg-muted/20 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <FolderOpen aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h3 className="font-semibold">
              {hasActiveFilters
                ? "No products match your filters"
                : "No products yet"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasActiveFilters
                ? "Try a different keyword or clear the filters."
                : "Approved products will appear here as soon as they are available."}
            </p>
          </div>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>
              <X aria-hidden="true" />
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div
            aria-busy={loading}
            className={`grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
              loading ? "pointer-events-none opacity-60" : "opacity-100"
            }`}
          >
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between gap-4 pt-2"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages || loading}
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
};

export default ProductList;
