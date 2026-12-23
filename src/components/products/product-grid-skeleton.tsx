import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading placeholder for product grids — shared by the homepage product
 * list, the /products page and its Suspense fallback.
 */
export const ProductGridSkeleton = ({ autoFit = false }: { autoFit?: boolean }) => (
  <div
    role="status"
    aria-label="Loading products"
    className={
      autoFit
        ? "grid gap-4"
        : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
    }
    style={
      autoFit
        ? {
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(100%, 310px), 1fr))",
          }
        : undefined
    }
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
