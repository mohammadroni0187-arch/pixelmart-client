"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Menu,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { authClient } from "@/lib/auth-client";
import {
  getDashboardPath,
  getRoleLabel,
  isDashboardRole,
  type DashboardRole,
} from "@/lib/dashboard";

export type { DashboardNavItem };

export interface DashboardShellProps {
  role: DashboardRole;
  /** Short description shown under the welcome heading. */
  description: string;
  items: readonly DashboardNavItem[];
  children: ReactNode;
}

/** Loading frame shared by all dashboard routes (also the Suspense fallback). */
export function DashboardShellSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <div className="hidden space-y-4 rounded-2xl border bg-card p-4 lg:block">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
        <div className="min-w-0 space-y-6">
          <div className="space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-64 max-w-full" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
          <Skeleton className="h-12 w-full rounded-xl" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** Retry panel shared by every dashboard view when a request fails. */
export function DashboardErrorPanel({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
      <ShieldAlert
        aria-hidden="true"
        className="mx-auto size-8 text-destructive"
      />
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      <Button type="button" variant="outline" className="mt-5" onClick={onRetry}>
        <RefreshCw aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

/**
 * Shared frame for the three role dashboards (/buyer, /seller, /admin).
 *
 * Client-side gate: signed-out visitors are redirected to /login with a
 * return path, and signed-in users whose role does not match the dashboard
 * see an access-denied panel instead of the dashboard content. The APIs each
 * dashboard calls enforce the same role independently on the backend.
 */
export function DashboardShell({
  role,
  description,
  items,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  // `/dashboard/*` is an alias of the canonical `/buyer`, `/seller` and
  // `/admin` routes. Navigation state is computed from the canonical path so
  // sidebar highlighting works identically on both URL shapes.
  const navPathname =
    pathname === "/dashboard" ? "/" : pathname.replace(/^\/dashboard(?=\/)/, "");

  const user = session?.user;
  const signedIn = user != null;
  const roleLabel = getRoleLabel(role);
  const userRoleLabel = getRoleLabel(user?.role);

  useEffect(() => {
    if (!isPending && !signedIn) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, signedIn, router, pathname]);

  // Close the mobile drawer on Escape and lock background scrolling while open.
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

 if (isPending || !signedIn) {
  return (
    <>
      <DashboardShellSkeleton />
      <div hidden aria-hidden="true">
        {children}
      </div>
    </>
  );
}

  if (!user || user.role !== role) {
    const ownRole = user?.role;
    const ownDashboardPath = isDashboardRole(ownRole)
      ? getDashboardPath(ownRole)
      : null;

    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <ShieldAlert
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <h1 className="mt-4 text-xl font-semibold">
            {roleLabel} access only
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Only {roleLabel.toLowerCase()} accounts can open the {roleLabel}{" "}
            Dashboard. You are signed in as{" "}
            <span className="font-medium text-foreground">{user.name}</span> (
            <span className="font-medium text-foreground">{userRoleLabel}</span>
            ).
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to home
            </Link>
            {ownDashboardPath && ownDashboardPath !== pathname && (
              <Link
                href={ownDashboardPath}
                className={buttonVariants({ variant: "default" })}
              >
                Go to my dashboard
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
        <div hidden aria-hidden="true">
  {children}
</div>
      </div>
      
    );
  }

  const sidebarProps = {
    role,
    user: {
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image ?? null,
    },
    items,
    pathname: navPathname,
  } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-hidden rounded-2xl border border-border/80 bg-linear-to-b from-card to-indigo-500/5 shadow-lg shadow-indigo-950/10 backdrop-blur lg:block">
          <DashboardSidebar {...sidebarProps} />
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Open dashboard menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu aria-hidden="true" />
              Dashboard menu
            </Button>
            <span className="inline-flex items-center rounded-full border bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
              {roleLabel} Dashboard
            </span>
          </div>

          <header className="max-w-3xl rounded-2xl border border-border/80 bg-linear-to-r from-card via-card to-indigo-500/10 p-5 shadow-lg shadow-indigo-950/10 sm:p-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              {roleLabel} Dashboard
            </p>
            <div className="mt-3 flex items-center gap-3">
              <UserAvatar
                name={user.name}
                image={user.image}
                decorative
                className="size-11 text-base"
              />
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Welcome back, {user.name}
              </h1>
            </div>
            <p className="mt-2.5 text-muted-foreground">{description}</p>
          </header>

          <div className="min-w-0">{children}</div>
        </div>
      </div>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${roleLabel} dashboard navigation`}
          className="fixed inset-0 z-60 lg:hidden"
        >
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="absolute inset-0 h-full w-full cursor-default bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(20rem,85vw)] border-r bg-background shadow-2xl">
            <DashboardSidebar
              {...sidebarProps}
              onNavigate={() => setMobileOpen(false)}
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Shared alert banner used for inline success/error feedback in dashboards. */
export function DashboardNotice({
  tone,
  children,
}: {
  tone: "success" | "error" | "info";
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm text-destructive"
          : tone === "success"
            ? "flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-700 dark:text-emerald-300"
            : "flex items-start gap-2.5 rounded-xl border border-border bg-muted/30 p-3.5 text-sm text-muted-foreground"
      }
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
