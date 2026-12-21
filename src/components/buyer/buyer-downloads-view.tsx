"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  FolderDown,
  LoaderCircle,
  ShieldAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DashboardEmptyState,
} from "@/components/dashboard/dashboard-ui";
import {
  DashboardErrorPanel,
  DashboardNotice,
} from "@/components/dashboard/dashboard-shell";
import { authClient } from "@/lib/auth-client";
import {
  fetchAllBuyerOrders,
  getPurchasedItems,
  type PurchasedItem,
} from "@/lib/buyer";
import { formatCartDate, formatCartPrice } from "@/lib/cart";
import {
  downloadOrderProduct,
  OrderAuthError,
  OrderForbiddenError,
  type Order,
} from "@/lib/orders";
import { isAbortError } from "@/lib/products";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent(
  "/buyer/downloads"
)}`;

type DownloadsResult =
  | { key: string; status: "success"; orders: Order[] }
  | { key: string; status: "forbidden"; error: string }
  | { key: string; status: "error"; error: string };

function DownloadsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading downloads" className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5"
        >
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-56 max-w-full" />
            <Skeleton className="h-4 w-44 max-w-full" />
          </div>
          <Skeleton className="h-8 w-28 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function BuyerDownloadsView() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isBuyer = user?.role === "buyer";

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<DownloadsResult | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const currentKey =
    user && isBuyer ? `${user.id}::buyer-downloads::${attempt}` : null;

  useEffect(() => {
    if (!currentKey) return;

    const controller = new AbortController();
    let active = true;

    fetchAllBuyerOrders(controller.signal)
      .then((orders) => {
        if (!active) return;
        setResult({ key: currentKey, status: "success", orders });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;

        if (cause instanceof OrderAuthError) {
          router.replace(LOGIN_REDIRECT);
          return;
        }

        if (cause instanceof OrderForbiddenError) {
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
              : "Something went wrong while loading your downloads.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [currentKey, router]);

  const handleDownload = async (item: PurchasedItem) => {
    if (downloadingKey !== null) return;

    setDownloadingKey(item.key);
    setDownloadError(null);

    try {
      const downloadUrl = await downloadOrderProduct(
        item.orderId,
        item.productId
      );
      window.location.assign(downloadUrl);
    } catch (cause) {
      setDownloadError(
        cause instanceof Error
          ? cause.message
          : "Could not download this product. Please try again."
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  if (!user || !isBuyer) {
    return <DownloadsSkeleton />;
  }

  if (result === null || result.key !== currentKey) {
    return <DownloadsSkeleton />;
  }

  if (result.status === "forbidden") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <ShieldAlert
          aria-hidden="true"
          className="mx-auto size-8 text-muted-foreground"
        />
        <h2 className="mt-4 text-xl font-semibold">Buyer access only</h2>
        <p className="mt-2 text-sm text-muted-foreground">{result.error}</p>
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load your downloads"
        message={result.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const items = getPurchasedItems(result.orders);
  const paidOrderCount = new Set(items.map((item) => item.orderId)).size;

  if (items.length === 0) {
    return (
      <div className="space-y-5">
        {downloadError && (
          <DashboardNotice tone="error">
            <p>{downloadError}</p>
          </DashboardNotice>
        )}
        <DashboardEmptyState
          icon={FolderDown}
          title="No downloads yet"
          description="Once a payment for one of your orders is verified, its product files are unlocked here. Only paid orders can be downloaded."
          action={
            <Link
              href="/products"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Explore products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{items.length}</span>{" "}
        {items.length === 1 ? "file" : "files"} from{" "}
        <span className="font-medium text-foreground">
          {paidOrderCount}
        </span>{" "}
        paid {paidOrderCount === 1 ? "order" : "orders"}. Downloads are verified
        server-side and issued as short-lived signed links.
      </p>

      {downloadError && (
        <DashboardNotice tone="error">
          <p>{downloadError}</p>
        </DashboardNotice>
      )}

      <ul className="space-y-4">
        {items.map((item) => {
          const dateLabel = formatCartDate(item.purchasedAt);
          const busy = downloadingKey === item.key;
          return (
            <li
              key={item.key}
              className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{item.category}</Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {item.tranId}
                  </span>
                </div>
                <h2 className="truncate font-semibold leading-snug">
                  {item.title}
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {dateLabel && <span>Purchased {dateLabel}</span>}
                  <span className="font-medium text-foreground tabular-nums">
                    {formatCartPrice(item.price, item.currency)}
                  </span>
                  <Link
                    href={`/buyer/orders/${encodeURIComponent(item.orderId)}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    View order
                  </Link>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                disabled={downloadingKey !== null}
                onClick={() => void handleDownload(item)}
              >
                {busy ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                  />
                ) : (
                  <Download aria-hidden="true" />
                )}
                {busy ? "Preparing download…" : "Download"}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
