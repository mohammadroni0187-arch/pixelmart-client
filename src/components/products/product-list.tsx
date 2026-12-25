"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Component,
  FolderOpen,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  PlayCircle,
  Puzzle,
  RefreshCw,
  Search,
  Shapes,
  Tag,
  Type,
  X,
} from "lucide-react";

import {
  ProductShelfCard,
  ProductShelfSkeleton,
  shelfGridClass,
} from "@/components/home/product-shelf-card";
import { SellerPromoCard } from "@/components/home/seller-promo-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PRODUCT_SORT_OPTIONS,
  fetchProducts,
  isAbortError,
  isProductSort,
  type ProductSort,
  type ProductsResponse,
} from "@/lib/products";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;
const DEBOUNCE_MS = 350;

type FetchResult =
  | { key: string; status: "success"; data: ProductsResponse }
  | { key: string; status: "error"; error: string };

function requestKey(
  search: string,
  category: string,
  sort: ProductSort,
  page: number,
  attempt: number
): string {
  return `${search}::${category}::${sort}::${page}::${attempt}`;
}

function mergeCategories(previous: string[], incoming: string[]): string[] {
  const merged = new Set(previous);
  for (const value of incoming) {
    const trimmed = value.trim();
    if (trimmed) merged.add(trimmed);
  }
  return Array.from(merged).sort((a, b) => a.localeCompare(b));
}

/** Maps real category names to a fitting glyph for the category sidebar. */
function CategoryIcon({
  category,
  className,
}: {
  category: string;
  className?: string;
}) {
  const key = category.toLowerCase();
  let Icon = Tag;
  if (key.includes("template") || key.includes("theme")) Icon = LayoutTemplate;
  else if (key.includes("ui") || key.includes("kit")) Icon = Component;
  else if (
    key.includes("graphic") ||
    key.includes("illustr") ||
    key.includes("art")
  ) {
    Icon = Palette;
  } else if (key.includes("plugin") || key.includes("addon") || key.includes("add-on")) {
    Icon = Puzzle;
  } else if (key.includes("code") || key.includes("script") || key.includes("source")) {
    Icon = Code2;
  } else if (
    key.includes("media") ||
    key.includes("video") ||
    key.includes("audio") ||
    key.includes("music")
  ) {
    Icon = PlayCircle;
  } else if (key.includes("font") || key.includes("type")) {
    Icon = Type;
  } else if (key.includes("icon") || key.includes("logo") || key.includes("shape")) {
    Icon = Shapes;
  }
  return <Icon aria-hidden="true" className={className} />;
}

const categoryRowClass = (active: boolean) =>
  cn(
    "inline-flex h-10 shrink-0 items-center justify-between gap-2 rounded-xl border px-3 text-[13px] font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card lg:h-auto lg:w-full lg:py-2.5",
    active
      ? "border-primary/40 bg-primary/10 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:bg-primary/15"
      : "border-transparent text-foreground/75 hover:border-primary/15 hover:bg-primary/[0.06] hover:text-foreground"
  );

const countBadgeClass = (active: boolean) =>
  cn(
    "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums",
    active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
  );

const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-border/70 bg-background/80 pr-7 pl-3 text-xs font-semibold text-foreground shadow-sm outline-none transition-colors hover:border-primary/35 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring/40 sm:pr-8 sm:pl-9 sm:text-[13px]";

const ProductList = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);

  // Settled request result, keyed by the request it belongs to. Loading and
  // error states are derived from it, so effects never call setState directly.
  const [result, setResult] = useState<FetchResult | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  // Real counts only when the API response covers a complete result set.
  const [allTotal, setAllTotal] = useState<number | null>(null);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    {}
  );

  const listRef = useRef<HTMLDivElement>(null);
  const previousPageRef = useRef(1);

  const currentKey = requestKey(search, category, sort, page, attempt);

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
    const key = requestKey(search, category, sort, page, attempt);

    fetchProducts(
      { search, category, sort, page, limit: PAGE_SIZE },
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

        if (!search) {
          if (!category) {
            setAllTotal(response.pagination.total);
            if (response.pagination.total <= PAGE_SIZE) {
              const counts: Record<string, number> = {};
              for (const item of response.products) {
                counts[item.category] = (counts[item.category] ?? 0) + 1;
              }
              setCategoryCounts(counts);
            }
          } else {
            setCategoryCounts((previous) => ({
              ...previous,
              [category]: response.pagination.total,
            }));
          }
        }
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
  }, [search, category, sort, page, attempt]);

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

  const hasActiveFilters =
    search !== "" || category !== "" || sort !== "newest";
  const showError = currentError !== null && !loading;
  const showSkeleton = loading && staleData === null;
  const showEmpty =
    !loading && currentError === null && (currentData?.products.length ?? 0) === 0;

  const selectCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const selectSort = (value: string) => {
    if (!isProductSort(value)) return;
    setSort(value);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setSearch("");
    setCategory("");
    setSort("newest");
    setPage(1);
  };

  // Submitting the search (Enter or the search button) opens the full
  // Explore Products page with the same query in the URL.
  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  const resultGridClass = shelfGridClass();

  return (
    <div ref={listRef} className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,14.75rem)_minmax(0,1fr)] lg:items-start xl:gap-7">
        <aside className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_15rem] lg:sticky lg:top-24 lg:grid-cols-1">
          <div
            id="categories"
            className="scroll-mt-24 rounded-2xl border border-border/70 bg-card/90 p-3 shadow-pm-card sm:p-4"
          >
            <div className="flex items-center gap-2.5 px-1 pb-3">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                <LayoutGrid aria-hidden="true" className="size-4" />
              </span>
              <h3 className="text-[15px] font-bold tracking-tight text-foreground">
                Categories
              </h3>
            </div>

            <div
              role="group"
              aria-label="Filter products by category"
              className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              <button
                type="button"
                aria-pressed={category === ""}
                className={categoryRowClass(category === "")}
                onClick={() => selectCategory("")}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <LayoutGrid aria-hidden="true" className="size-4 shrink-0" />
                  <span className="truncate">All Categories</span>
                </span>
                {allTotal !== null && (
                  <span className={countBadgeClass(category === "")}>
                    {allTotal}
                  </span>
                )}
              </button>
              {categories.map((value) => {
                const active = category === value;
                const count = categoryCounts[value];
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    className={categoryRowClass(active)}
                    onClick={() => selectCategory(value)}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <CategoryIcon
                        category={value}
                        className="size-4 shrink-0"
                      />
                      <span className="truncate">{value}</span>
                    </span>
                    {typeof count === "number" && (
                      <span className={countBadgeClass(active)}>{count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <SellerPromoCard />
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-col gap-2.5 rounded-2xl border border-border/70 bg-card/85 p-2.5 shadow-pm-card backdrop-blur sm:p-3 xl:flex-row xl:items-center">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative min-w-0 flex-1"
            >
              <button
                type="submit"
                aria-label="Search products"
                className="absolute top-1/2 left-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Search aria-hidden="true" className="size-4" />
              </button>
              <Input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search for products…"
                aria-label="Search products"
                className="h-11 rounded-xl border-border/70 bg-background/80 pr-10 pl-10 text-sm shadow-sm focus-visible:border-primary/50 focus-visible:bg-background"
              />
              {query !== "" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2"
                  onClick={() => setQuery("")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                </Button>
              )}
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative min-w-[8.5rem] flex-1 sm:w-40 sm:flex-none">
                <span className="sr-only">Filter by category</span>
                <LayoutGrid
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 hidden size-4 -translate-y-1/2 text-primary/70 sm:block"
                />
                <select
                  value={category}
                  onChange={(event) => selectCategory(event.target.value)}
                  className={selectClass}
                  aria-label="Filter by category"
                >
                  <option value="">All categories</option>
                  {categories.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground sm:right-3"
                />
              </label>

              <label className="relative min-w-[8.5rem] flex-1 sm:w-44 sm:flex-none">
                <span className="sr-only">Sort products</span>
                <ArrowUpDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 hidden size-4 -translate-y-1/2 text-primary/70 sm:block"
                />
                <select
                  value={sort}
                  onChange={(event) => selectSort(event.target.value)}
                  className={selectClass}
                  aria-label="Sort products"
                >
                  {PRODUCT_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground sm:right-3"
                />
              </label>

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-11 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X aria-hidden="true" />
                  Clear filters
                </Button>
              )}

              {pagination && !showError && (
                <p
                  aria-live="polite"
                  className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-primary/15 bg-primary/[0.07] px-3.5 text-xs font-semibold text-primary tabular-nums sm:h-11 sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-emerald-500"
                  />
                  {pagination.total} product{pagination.total === 1 ? "" : "s"}
                </p>
              )}
            </div>
          </div>

          {showError ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-destructive/25 bg-card/80 px-6 py-14 text-center shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle aria-hidden="true" className="size-6" />
              </span>
              <div>
                <h3 className="font-semibold">Couldn&apos;t load products</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {currentError}
                </p>
              </div>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setAttempt((value) => value + 1)}
              >
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : showSkeleton ? (
            <div
              role="status"
              aria-label="Loading products"
              className={shelfGridClass()}
            >
              <span className="sr-only">Loading products…</span>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="h-full min-w-0">
                  <ProductShelfSkeleton />
                </div>
              ))}
            </div>
          ) : showEmpty ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-border/70 bg-card/80 px-6 py-14 text-center shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <FolderOpen aria-hidden="true" className="size-6" />
              </span>
              <div>
                <h3 className="font-semibold">
                  {search !== "" || category !== ""
                    ? "No products match your filters"
                    : "No products yet"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {search !== "" || category !== ""
                    ? "Try a different keyword or clear the filters."
                    : "Approved products will appear here as soon as they are available."}
                </p>
              </div>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={clearFilters}
                >
                  <X aria-hidden="true" />
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div
                aria-busy={loading}
                className={cn(
                  "transition-opacity duration-200",
                  resultGridClass,
                  loading ? "pointer-events-none opacity-60" : "opacity-100"
                )}
              >
                {products.map((product) => (
                  <ProductShelfCard key={product._id} product={product} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex flex-wrap items-center justify-center gap-2 pt-1"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-full px-3.5"
                    disabled={pagination.page <= 1 || loading}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                  >
                    <ChevronLeft aria-hidden="true" />
                    Previous
                  </Button>
                  <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground shadow-pm-brand tabular-nums">
                    {pagination.page}
                  </span>
                  <span className="px-1 text-xs text-muted-foreground">
                    of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-full px-3.5"
                    disabled={
                      pagination.page >= pagination.totalPages || loading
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
      </div>
    </div>
  );
};

export default ProductList;
