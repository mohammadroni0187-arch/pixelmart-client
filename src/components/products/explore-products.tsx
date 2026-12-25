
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
  ChevronDown,
  Code2,
  Download,
  Layers3,
  Laptop,
  ShieldCheck,
  Sparkles,
  Zap,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  RefreshCw,
  Search,
  SlidersHorizontal,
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
import { SellerPromoCard } from "../home/seller-promo-card";

const PAGE_SIZE = 12;
const DEBOUNCE_MS = 350;
const MAX_PRICE = 10000;
const RATING_OPTIONS = [4, 3, 2, 1] as const;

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

const ExploreProducts = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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

  const [query, setQuery] = useState(q);
  const [minInput, setMinInput] = useState(
    minPrice !== undefined ? String(minPrice) : ""
  );
  const [maxInput, setMaxInput] = useState(
    maxPrice !== undefined ? String(maxPrice) : ""
  );
  const [priceError, setPriceError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const listRef = useRef<HTMLDivElement>(null);
  const previousPageRef = useRef(page);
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

      lastPushedRef.current = {
        q: nextQ,
        min: min.value,
        max: max.value,
      };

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

  useEffect(() => {
    const last = lastPushedRef.current;
    if (last.q === q && last.min === minPrice && last.max === maxPrice) return;

    lastPushedRef.current = { q, min: minPrice, max: maxPrice };
    setQuery(q);
    setMinInput(minPrice !== undefined ? String(minPrice) : "");
    setMaxInput(maxPrice !== undefined ? String(maxPrice) : "");
    setPriceError(null);
  }, [q, minPrice, maxPrice]);

  useEffect(() => {
    const timeout = setTimeout(
      () => applyTextInput("replace"),
      DEBOUNCE_MS
    );
    return () => clearTimeout(timeout);
  }, [applyTextInput]);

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
  }, [
    q,
    category,
    minPrice,
    maxPrice,
    minRating,
    fileType,
    onSale,
    sort,
    page,
    attempt,
  ]);

  useEffect(() => {
    if (previousPageRef.current !== page) {
      previousPageRef.current = page;
      listRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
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
    result !== null &&
    result.key === currentKey &&
    result.status === "error"
      ? result.error
      : null;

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
    updateUrl(
      { category: value === "" ? null : value, page: null },
      "push"
    );
  };

  const goToPage = (nextPage: number) => {
    if (nextPage === page) return;
    updateUrl(
      { page: nextPage <= 1 ? null : String(nextPage) },
      "push"
    );
  };

  const clearFilters = () => {
    setQuery("");
    setMinInput("");
    setMaxInput("");
    setPriceError(null);
    lastPushedRef.current = { q: "", min: undefined, max: undefined };
    router.replace(pathname, { scroll: false });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyTextInput("replace");
  };

  const filterSidebar = (
    <aside
      id="explore-filters"
      aria-label="Product filters"
      className={`${
        mobileFiltersOpen ? "block" : "hidden"
      } h-fit rounded-2xl border border-border/80 bg-card/90 p-4 shadow-lg shadow-indigo-950/5 dark:shadow-indigo-950/25 lg:sticky lg:top-24 lg:block`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold tracking-tight">Filters</h2>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 text-xs"
            onClick={clearFilters}
          >
            Clear all
          </Button>
        )}
      </div>

      <section className="border-t py-4">
        <h3 className="mb-2 text-sm font-semibold">Category</h3>

        <div className="grid gap-1">
          <Button
            type="button"
            variant={category === "" ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={category === ""}
            className="justify-start"
            onClick={() => selectCategory("")}
          >
            All categories
          </Button>

          {categories.map((value) => (
            <Button
              key={value}
              type="button"
              variant={category === value ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={category === value}
              className="justify-start truncate"
              onClick={() => selectCategory(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </section>

      <section className="border-t py-4">
        <label
          htmlFor="min-price"
          className="mb-2 block text-sm font-semibold"
        >
          Price range{" "}
          <span className="font-normal text-muted-foreground">(USD)</span>
        </label>

        <div className="flex items-center gap-2">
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
            className="h-9 min-w-0"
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
            className="h-9 min-w-0"
          />
        </div>

        {priceError && (
          <p
            id="price-error"
            role="alert"
            className="mt-2 text-xs text-destructive"
          >
            {priceError}
          </p>
        )}
      </section>

      <section className="grid gap-4 border-t py-4">
        <div>
          <label
            htmlFor="min-rating"
            className="mb-2 block text-sm font-semibold"
          >
            Minimum rating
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
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Any rating</option>

            {RATING_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}★ &amp; up
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="file-type"
            className="mb-2 block text-sm font-semibold"
          >
            File type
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
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Any file type</option>

            {FILE_TYPES.map((value) => (
              <option key={value} value={value}>
                {value.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </section>

      <Button
        type="button"
        variant={onSale ? "default" : "outline"}
        aria-pressed={onSale}
        className="w-full justify-between"
        onClick={() =>
          updateUrl(
            { onSale: onSale ? null : "true", page: null },
            "push"
          )
        }
      >
        On sale

        <span
          aria-hidden="true"
          className={`size-4 rounded-full border ${
            onSale
              ? "border-primary-foreground bg-primary-foreground"
              : "border-current"
          }`}
        />
      </Button>
    </aside>
  );

  return (
    <div ref={listRef} className="scroll-mt-24 space-y-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#11104d] text-white shadow-[0_28px_80px_-34px_rgba(39,24,120,0.65)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_18%,rgba(151,92,255,0.9),transparent_34%),radial-gradient(circle_at_58%_100%,rgba(39,115,255,0.55),transparent_38%),linear-gradient(115deg,#101044_0%,#17136b_54%,#4b20a8_100%)]"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:34px_34px] [mask-image:linear-gradient(90deg,black,transparent)]"
        />

        <div className="grid min-h-[330px] items-center gap-8 px-6 py-9 sm:px-9 sm:py-11 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-12">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-[0.16em] text-violet-100 uppercase shadow-inner shadow-white/5 backdrop-blur">
              <Sparkles
                aria-hidden="true"
                className="size-3.5 text-amber-300"
              />
              Browse & discover
            </span>

            <h1 className="mt-5 max-w-xl text-4xl leading-[1.08] font-extrabold tracking-[-0.045em] sm:text-5xl lg:text-[3.55rem]">
              Explore our{" "}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-200 to-sky-200 bg-clip-text text-transparent">
                digital products
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-indigo-100/85 sm:text-base sm:leading-7">
              Find thoughtful templates, creative tools and digital resources
              to move your next project forward.
            </p>

            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-white/30 bg-white p-1.5 shadow-[0_16px_45px_-20px_rgba(0,0,0,.55)] focus-within:ring-4 focus-within:ring-violet-300/25"
            >
              <Search
                aria-hidden="true"
                className="ml-3 size-5 shrink-0 text-violet-700"
              />

              <Input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products, categories, creators..."
                aria-label="Search products"
                className="h-11 min-w-0 border-0 bg-transparent px-1 text-sm text-slate-900 shadow-none placeholder:text-slate-500 focus-visible:ring-0"
              />

              {query !== "" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Clear search"
                  className="shrink-0 text-slate-500 hover:text-slate-900"
                  onClick={() => setQuery("")}
                >
                  <X aria-hidden="true" className="size-4" />
                </Button>
              )}

              <Button
                type="submit"
                className="h-11 shrink-0 rounded-xl bg-gradient-to-r from-violet-700 to-indigo-600 px-4 font-semibold text-white shadow-md shadow-violet-900/20 hover:from-violet-800 hover:to-indigo-700"
              >
                <span className="hidden sm:inline">Search</span>
                <Search aria-hidden="true" className="size-4 sm:hidden" />
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-indigo-100/80">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-300" />
                Approved products
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Download className="size-4 text-sky-200" />
                Digital downloads
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Zap className="size-4 text-amber-300" />
                Instant access after purchase
              </span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto hidden h-[270px] w-full max-w-[470px] lg:block"
          >
            <div className="absolute top-7 right-8 h-52 w-72 rotate-[-5deg] rounded-[1.6rem] border border-white/25 bg-white/10 p-3 shadow-[0_30px_65px_-25px_rgba(0,0,0,.6)] backdrop-blur-md">
              <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-[#17134f] via-[#25218a] to-[#6845d9] p-4">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-rose-300" />
                  <span className="size-2 rounded-full bg-amber-300" />
                  <span className="size-2 rounded-full bg-emerald-300" />
                  <span className="ml-auto text-[9px] font-semibold tracking-widest text-white/60">
                    PIXELMART
                  </span>
                </div>

                <div className="mt-5 grid flex-1 grid-cols-[1fr_.8fr] gap-3">
                  <div className="space-y-2">
                    <div className="h-2 w-4/5 rounded-full bg-white/80" />
                    <div className="h-2 w-3/5 rounded-full bg-violet-200/70" />
                    <div className="mt-4 h-14 rounded-lg border border-white/20 bg-white/10" />
                    <div className="h-2 w-2/3 rounded-full bg-white/50" />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-cyan-300/80" />
                    <div className="rounded-lg bg-fuchsia-300/80" />
                    <div className="col-span-2 rounded-lg bg-violet-200/80" />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[10px] text-white/80">
                  <span>Creative dashboard UI</span>
                  <span className="rounded-full bg-emerald-300/20 px-2 py-1 text-emerald-100">
                    Ready to use
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute right-0 bottom-2 left-4 h-4 rounded-[50%] bg-indigo-950/50 blur-xl" />
            <div className="absolute right-1 bottom-5 left-0 h-3 rounded-full border border-white/35 bg-gradient-to-r from-slate-200 via-white to-slate-300 shadow-xl" />

            <div className="absolute top-0 left-3 flex size-14 -rotate-12 items-center justify-center rounded-2xl border border-white/30 bg-cyan-300/20 text-cyan-100 shadow-xl backdrop-blur">
              <Code2 className="size-7" />
            </div>

            <div className="absolute right-2 bottom-14 flex size-16 rotate-12 items-center justify-center rounded-2xl border border-white/30 bg-fuchsia-300/20 text-fuchsia-100 shadow-xl backdrop-blur">
              <Layers3 className="size-8" />
            </div>

            <div className="absolute bottom-0 left-16 flex items-center gap-2 rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur">
              <Laptop className="size-4" />
              Digital workspace
            </div>

            <div className="absolute top-16 right-0 size-3 rounded-full bg-amber-300 shadow-[0_0_22px_rgba(252,211,77,.9)]" />
          </div>
        </div>
      </section>

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
            The marketplace
          </p>

          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Find the right digital resource
          </h2>

          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Explore approved products from independent creators and narrow the
            list to what you need.
          </p>
        </div>

        <span className="hidden rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary sm:inline-flex">
          Curated digital goods
        </span>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] xl:gap-7">
        <div className="space-y-4">
          {filterSidebar}
          <div className="hidden lg:block">
            <SellerPromoCard />
          </div>
        </div>

        <section
          id="explore-results"
          aria-label="Product results"
          className="min-w-0 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/90 p-3 shadow-sm shadow-indigo-950/5 sm:p-4">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl lg:hidden"
                aria-expanded={mobileFiltersOpen}
                aria-controls="explore-filters"
                onClick={() => setMobileFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" />
                {mobileFiltersOpen ? "Hide filters" : "Filters"}
              </Button>

              <p aria-live="polite" className="text-sm font-semibold text-foreground">
                {pagination
                  ? `${pagination.total} product${pagination.total === 1 ? "" : "s"} found`
                  : "Browse approved products"}
              </p>
            </div>

            <label className="relative flex min-w-[190px] items-center">
              <span className="sr-only">Sort products</span>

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
                className="h-10 w-full appearance-none rounded-xl border border-border/70 bg-background px-3 pr-9 text-xs font-semibold text-foreground outline-none transition hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {PRODUCT_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 size-4 text-muted-foreground"
              />
            </label>
          </div>

          {showError ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/25 bg-card/80 px-6 py-14 text-center shadow-sm">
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
                type="button"
                variant="outline"
                onClick={() => setAttempt((value) => value + 1)}
              >
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : showSkeleton ? (
            <ProductGridSkeleton autoFit />
          ) : showEmpty ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border/70 bg-card/80 px-6 py-16 text-center shadow-sm">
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
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div
                aria-busy={loading}
                className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 ${
                  loading
                    ? "pointer-events-none opacity-60"
                    : "opacity-100"
                }`}
              >
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product} variant="explore"
                  />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/80 px-4 py-3"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    disabled={pagination.page <= 1 || loading}
                    onClick={() => goToPage(page - 1)}
                  >
                    <ChevronLeft aria-hidden="true" />
                    Previous
                  </Button>

                  <p className="text-xs font-medium text-muted-foreground">
                    Page{" "}
                    <span className="font-bold text-foreground">
                      {pagination.page}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-foreground">
                      {pagination.totalPages}
                    </span>
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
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
        </section>
      </div>

      <div className="lg:hidden">
        <SellerPromoCard />
      </div>
    </div>
  );
};

export default ExploreProducts;
