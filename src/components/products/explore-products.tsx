"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { ProductCard } from "./product-card";
import { ProductGridSkeleton } from "./product-grid-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DEFAULT_PRODUCT_SORT,
  fetchProducts,
  FILE_TYPES,
  isAbortError,
  isFileType,
  isProductSort,
  PRODUCT_SORT_OPTIONS,
  type FileType,
  type ProductsResponse,
} from "@/lib/products";

const PAGE_SIZE = 12;
const DEBOUNCE_MS = 350;
/** Matches the server bound (products must cost $0.01–$10,000). */
const MAX_PRICE = 10000;
/** Minimum rating options offered in the filter (server accepts 1–5). */
const RATING_OPTIONS = [4, 3, 2, 1] as const;

/** Reads a validated minimum rating from the URL (invalid values ignored). */
function parseRatingParam(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) return undefined;
  return parsed;
}

type FetchResult =
  | { key: string; status: "success"; data: ProductsResponse }
  | { key: string; status: "error"; error: string };

type PriceInputResult =
  | { ok: true; value: number | undefined }
  | { ok: false; error: string };

/** Parses a typed price field: empty → undefined, otherwise 0–10000. */
function parsePriceInput(raw: string): PriceInputResult {
  const trimmed = raw.trim();
  if (trimmed === "") return { ok: true, value: undefined };

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { ok: false, error: "Enter a valid amount." };
  }
  if (parsed < 0) {
    return { ok: false, error: "Price can't be negative." };
  }
  if (parsed > MAX_PRICE) {
    return {
      ok: false,
      error: `Price can't be more than $${MAX_PRICE.toLocaleString("en-US")}.`,
    };
  }
  return { ok: true, value: Math.round(parsed * 100) / 100 };
}

/** Reads a validated price bound from the URL (invalid values are ignored). */
function parsePriceParam(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > MAX_PRICE) {
    return undefined;
  }
  return parsed;
}

function mergeCategories(previous: string[], incoming: string[]): string[] {
  const merged = new Set(previous);
  for (const value of incoming) {
    const trimmed = value.trim();
    if (trimmed) merged.add(trimmed);
  }
  return Array.from(merged).sort((a, b) => a.localeCompare(b));
}

function requestKey(
  search: string,
  category: string,
  minPrice: number | undefined,
  maxPrice: number | undefined,
  minRating: number | undefined,
  fileType: string,
  onSale: boolean,
  sort: string,
  page: number,
  attempt: number
): string {
  return [
    search,
    category,
    minPrice ?? "",
    maxPrice ?? "",
    minRating ?? "",
    fileType,
    onSale ? "sale" : "",
    sort,
    page,
    attempt,
  ].join("::");
}

/**
 * Explore Products page body. All filter state (search, category, price
 * range, sorting, page) lives in the URL query string so results are
 * shareable and survive reloads; every query is executed by the backend
 * (GET /api/products) against approved products only.
 */
const ExploreProducts = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // --- URL → filter state ---------------------------------------------
  const q = (searchParams.get("q") ?? "").trim();
  const category = (searchParams.get("category") ?? "").trim();
  const minPrice = parsePriceParam(searchParams.get("minPrice"));
  const maxPrice = parsePriceParam(searchParams.get("maxPrice"));
  const sortValue = searchParams.get("sort");
  const sort = isProductSort(sortValue) ? sortValue : DEFAULT_PRODUCT_SORT;
  const minRating = parseRatingParam(searchParams.get("minRating"));
  const fileTypeRaw = (searchParams.get("fileType") ?? "").trim();
  const fileType: FileType | "" = isFileType(fileTypeRaw) ? fileTypeRaw : "";
  const onSale = searchParams.get("onSale") === "true";
  const pageParam = Number(searchParams.get("page"));
  const page =
    Number.isFinite(pageParam) && pageParam >= 1 ? Math.floor(pageParam) : 1;

  // --- local input state (debounced into the URL) ----------------------
  const [query, setQuery] = useState(q);
  const [minInput, setMinInput] = useState(
    minPrice !== undefined ? String(minPrice) : ""
  );
  const [maxInput, setMaxInput] = useState(
    maxPrice !== undefined ? String(maxPrice) : ""
  );
  const [priceError, setPriceError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Settled request result, keyed by the request it belongs to. Loading and
  // error states are derived from it, so effects never call setState directly.
  const [result, setResult] = useState<FetchResult | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const listRef = useRef<HTMLDivElement>(null);
  const previousPageRef = useRef(page);
  // Last text/price values pushed to the URL — lets us tell our own
  // navigations apart from external ones (back/forward, links).
  const lastPushedRef = useRef({ q, min: minPrice, max: maxPrice });

  const updateUrl = useCallback(
    (patch: Record<string, string | null>, mode: "push" | "replace") => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null) params.delete(key);
        else params.set(key, value);
      }
      const queryString = params.toString();
      router[mode](queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [searchParams, pathname, router]
  );

  /**
   * Validates the search + price inputs and pushes them to the URL
   * (page resets to 1). Returns false when the price range is invalid —
   * the URL keeps the last valid state in that case.
   */
  const applyTextInput = useCallback(
    (mode: "push" | "replace"): boolean => {
      const nextQ = query.trim();
      const min = parsePriceInput(minInput);
      const max = parsePriceInput(maxInput);

      if (!min.ok) {
        setPriceError(min.error);
        return false;
      }
      if (!max.ok) {
        setPriceError(max.error);
        return false;
      }
      if (
        min.value !== undefined &&
        max.value !== undefined &&
        min.value > max.value
      ) {
        setPriceError("Minimum price can't be higher than maximum price.");
        return false;
      }
      setPriceError(null);

      const last = lastPushedRef.current;
      if (last.q === nextQ && last.min === min.value && last.max === max.value) {
        return true;
      }

      lastPushedRef.current = { q: nextQ, min: min.value, max: max.value };
      updateUrl(
        {
          q: nextQ === "" ? null : nextQ,
          minPrice: min.value === undefined ? null : String(min.value),
          maxPrice: max.value === undefined ? null : String(max.value),
          page: null,
        },
        mode
      );
      return true;
    },
    [query, minInput, maxInput, updateUrl]
  );

  // Adopt URL changes we did not push ourselves (back/forward navigation,
  // links from other pages) so the inputs never drift from the results.
  useEffect(() => {
    const last = lastPushedRef.current;
    if (last.q === q && last.min === minPrice && last.max === maxPrice) return;
    lastPushedRef.current = { q, min: minPrice, max: maxPrice };
    setQuery(q);
    setMinInput(minPrice !== undefined ? String(minPrice) : "");
    setMaxInput(maxPrice !== undefined ? String(maxPrice) : "");
    setPriceError(null);
  }, [q, minPrice, maxPrice]);

  // Debounce search/price typing before it hits the URL (and the API).
  useEffect(() => {
    const timeout = setTimeout(() => applyTextInput("replace"), DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [applyTextInput]);

  // Fetch approved products from the public API.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const key = requestKey(
      q,
      category,
      minPrice,
      maxPrice,
      minRating,
      fileType,
      onSale,
      sort,
      page,
      attempt
    );

    fetchProducts(
      {
        search: q,
        category,
        minPrice,
        maxPrice,
        minRating,
        fileType: fileType === "" ? undefined : fileType,
        onSale: onSale ? true : undefined,
        sort,
        page,
        limit: PAGE_SIZE,
      },
      controller.signal
    )
      .then((response) => {
        if (!active) return;
        setResult({ key, status: "success", data: response });
        // Keep the active category selectable even when it matches nothing.
        setCategories((previous) =>
          mergeCategories(previous, [
            ...response.products.map((product) => product.category),
            category,
          ])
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
  }, [q, category, minPrice, maxPrice, minRating, fileType, onSale, sort, page, attempt]);

  // Bring the user back to the top of the results when they change pages.
  useEffect(() => {
    if (previousPageRef.current !== page) {
      previousPageRef.current = page;
      listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [page]);

  const currentKey = requestKey(
    q,
    category,
    minPrice,
    maxPrice,
    minRating,
    fileType,
    onSale,
    sort,
    page,
    attempt
  );

  const loading = result === null || result.key !== currentKey;
  const currentData =
    result !== null &&
    result.key === currentKey &&
    result.status === "success"
      ? result.data
      : null;
  const currentError =
    result !== null && result.key === currentKey && result.status === "error"
      ? result.error
      : null;
  // Last successful payload — kept visible (dimmed) while a new request runs.
  const staleData =
    result !== null && result.status === "success" ? result.data : null;

  const displayData = currentData ?? staleData;
  const products = displayData?.products ?? [];
  const pagination = displayData?.pagination;

  const hasActiveFilters =
    q !== "" ||
    category !== "" ||
    minPrice !== undefined ||
    maxPrice !== undefined ||
    minRating !== undefined ||
    fileType !== "" ||
    onSale ||
    sort !== DEFAULT_PRODUCT_SORT ||
    page !== 1;

  const showError = currentError !== null && !loading;
  const showSkeleton = loading && staleData === null;
  const showEmpty =
    !loading &&
    currentError === null &&
    (currentData?.products.length ?? 0) === 0;

  const selectCategory = (value: string) => {
    if (value === category) return;
    updateUrl({ category: value === "" ? null : value, page: null }, "push");
  };

  const goToPage = (nextPage: number) => {
    if (nextPage === page) return;
    updateUrl({ page: nextPage <= 1 ? null : String(nextPage) }, "push");
  };

  const clearFilters = () => {
    setQuery("");
    setMinInput("");
    setMaxInput("");
    setPriceError(null);
    lastPushedRef.current = { q: "", min: undefined, max: undefined };
    router.replace(pathname, { scroll: false });
  };

  // Applying immediately on submit skips the debounce wait.
  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyTextInput("replace");
  };

  return (
    <div ref={listRef} className="scroll-mt-24 space-y-5">
      {/* Toolbar: search + price range + sorting + reset */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative w-full lg:max-w-sm"
        >
          <button
            type="submit"
            aria-label="Search products"
            className="absolute left-1 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Search aria-hidden="true" className="size-4" />
          </button>
          <Input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, description or tags…"
            aria-label="Search products"
            className="h-9 pl-9 pr-9"
          />
          {query !== "" && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2"
              onClick={() => setQuery("")}
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="min-price"
              className="text-sm whitespace-nowrap text-muted-foreground"
            >
              Price
            </label>
            <Input
              id="min-price"
              type="number"
              inputMode="decimal"
              min={0}
              max={MAX_PRICE}
              step="0.01"
              placeholder="Min"
              aria-label="Minimum price in USD"
              aria-invalid={priceError ? true : undefined}
              aria-describedby={priceError ? "price-error" : undefined}
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              className="h-9 w-24"
            />
            <span aria-hidden="true" className="text-muted-foreground">
              –
            </span>
            <Input
              id="max-price"
              type="number"
              inputMode="decimal"
              min={0}
              max={MAX_PRICE}
              step="0.01"
              placeholder="Max"
              aria-label="Maximum price in USD"
              aria-invalid={priceError ? true : undefined}
              aria-describedby={priceError ? "price-error" : undefined}
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              className="h-9 w-24"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="sort-products"
              className="text-sm whitespace-nowrap text-muted-foreground"
            >
              Sort by
            </label>
            <select
              id="sort-products"
              value={sort}
              onChange={(event) => {
                const value = event.target.value;
                updateUrl(
                  {
                    sort:
                      isProductSort(value) && value !== DEFAULT_PRODUCT_SORT
                        ? value
                        : null,
                    page: null,
                  },
                  "push"
                );
              }}
              className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              {PRODUCT_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="min-rating"
              className="text-sm whitespace-nowrap text-muted-foreground"
            >
              Rating
            </label>
            <select
              id="min-rating"
              value={minRating ?? ""}
              onChange={(event) => {
                const raw = event.target.value;
                const parsed = raw === "" ? undefined : Number(raw);
                updateUrl(
                  {
                    minRating:
                      parsed !== undefined && Number.isInteger(parsed)
                        ? String(parsed)
                        : null,
                    page: null,
                  },
                  "push"
                );
              }}
              className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="">Any rating</option>
              {RATING_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}★ &amp; up
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="file-type"
              className="text-sm whitespace-nowrap text-muted-foreground"
            >
              File
            </label>
            <select
              id="file-type"
              value={fileType}
              onChange={(event) => {
                const value = event.target.value;
                updateUrl(
                  {
                    fileType:
                      value !== "" && isFileType(value) ? value : null,
                    page: null,
                  },
                  "push"
                );
              }}
              className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="">Any file type</option>
              {FILE_TYPES.map((value) => (
                <option key={value} value={value}>
                  {value.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant={onSale ? "default" : "outline"}
            size="sm"
            aria-pressed={onSale}
            className="h-9"
            onClick={() =>
              updateUrl({ onSale: onSale ? null : "true", page: null }, "push")
            }
          >
            On sale
          </Button>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9"
              onClick={clearFilters}
            >
              <X aria-hidden="true" />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {priceError && (
        <p id="price-error" role="alert" className="text-sm text-destructive">
          {priceError}
        </p>
      )}

      {/* Category filters — options are derived from the products the API returns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium text-muted-foreground">
            Category
          </span>
          <Button
            type="button"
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
              type="button"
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

        {pagination && !showError && (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {pagination.total} product{pagination.total === 1 ? "" : "s"}
          </p>
        )}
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
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAttempt((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
            {hasActiveFilters && (
              <Button type="button" variant="ghost" onClick={clearFilters}>
                <X aria-hidden="true" />
                Clear filters
              </Button>
            )}
          </div>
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
                ? "Try a different keyword, price range, rating or file type."
                : "Approved products will appear here as soon as they are available."}
            </p>
          </div>
          {hasActiveFilters && (
            <Button type="button" variant="outline" onClick={clearFilters}>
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
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1 || loading}
                onClick={() => goToPage(Math.max(1, page - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages || loading}
                onClick={() => goToPage(page + 1)}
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

export default ExploreProducts;
