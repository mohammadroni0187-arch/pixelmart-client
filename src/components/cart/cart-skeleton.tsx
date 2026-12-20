import { Skeleton } from "@/components/ui/skeleton";

export function CartSkeleton({ label = "Loading cart" }: { label?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-start"
    >
      <div className="space-y-4">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center"
          >
            <Skeleton className="aspect-16/10 w-full shrink-0 rounded-xl sm:w-36" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-5 rounded-2xl border bg-card p-6">
        <Skeleton className="h-6 w-36" />
        <div className="space-y-3 border-y py-5">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-8" />
          </div>
          <div className="flex justify-between">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}
