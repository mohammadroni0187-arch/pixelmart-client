"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronDown,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  UserRound,
} from "lucide-react";

import { UserAvatar } from "@/components/ui/user-avatar";
import { authClient, authErrorMessage } from "@/lib/auth-client";
import { getDashboardPath, getRoleLabel } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

export interface ProfileMenuUser {
  name: string;
  email?: string;
  role?: string;
  image?: string | null;
}

interface ProfileMenuProps {
  user: ProfileMenuUser;
  /** "dropdown" for the desktop navbar, "stacked" inside the mobile menu. */
  variant?: "dropdown" | "stacked";
  /** Called after a menu item is chosen (used to close the mobile navbar menu). */
  onNavigate?: () => void;
}

const ITEM_CLASS =
  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

/**
 * Profile menu shown in the main navbar for every signed-in role.
 * My Profile opens /profile; My Dashboard resolves the authenticated user's
 * role to /buyer, /seller or /admin; Logout ends the Better Auth session.
 */
export function ProfileMenu({
  user,
  variant = "dropdown",
  onNavigate,
}: ProfileMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();

  const roleLabel = getRoleLabel(user.role);
  const dashboardPath = getDashboardPath(user.role);

  useEffect(() => {
    if (variant !== "dropdown" || !open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (containerRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, variant]);

  const close = () => {
    setOpen(false);
    setError(null);
    onNavigate?.();
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setError(null);
    const toastId = toast.loading("Logging out...");

    try {
      const { error: signOutError } = await authClient.signOut();
      if (signOutError) {
        const message = authErrorMessage(
          signOutError,
          "Could not log out. Please try again."
        );
        setError(message);
        toast.error(message, { id: toastId });
        return;
      }
      toast.success("Logged out successfully.", { id: toastId });
      setOpen(false);
      onNavigate?.();
      router.replace("/");
      router.refresh();
    } catch {
      const message = "Could not reach PixelMart. Please try again.";
      setError(message);
      toast.error(message, { id: toastId });
    } finally {
      setSigningOut(false);
    }
  };

  const renderMenuItems = () => (
    <>
      <Link
        href="/profile"
        role="menuitem"
        className={ITEM_CLASS}
        onClick={close}
      >
        <UserRound aria-hidden="true" className="size-4 shrink-0" />
        My Profile
      </Link>
      <Link
        href={dashboardPath}
        role="menuitem"
        className={ITEM_CLASS}
        onClick={close}
      >
        <LayoutDashboard aria-hidden="true" className="size-4 shrink-0" />
        My Dashboard
      </Link>
      <button
        type="button"
        role="menuitem"
        className={ITEM_CLASS}
        onClick={() => void handleSignOut()}
        disabled={signingOut}
      >
        {signingOut ? (
          <LoaderCircle
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin"
          />
        ) : (
          <LogOut aria-hidden="true" className="size-4 shrink-0" />
        )}
        {signingOut ? "Logging out…" : "Logout"}
      </button>
      {error && (
        <p
          role="alert"
          className="mx-2 mt-1 rounded-lg border border-destructive/30 bg-destructive/5 px-2.5 py-2 text-xs leading-5 text-destructive"
        >
          {error}
        </p>
      )}
    </>
  );

  const renderUserSummary = (compact: boolean) => (
    <div className={compact ? "flex items-center gap-3" : "flex items-center gap-3"}>
      <UserAvatar
        name={user.name}
        image={user.image}
        decorative
        className={compact ? "size-9 text-sm" : "size-10 text-base"}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {user.name}
        </p>
        {user.email && (
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        )}
        <span className="mt-1.5 inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
          {roleLabel}
        </span>
      </div>
    </div>
  );

  if (variant === "stacked") {
    return (
      <div className="rounded-2xl border border-border/70 bg-muted/40 p-3">
        {renderUserSummary(false)}
        <div className="mt-2.5 space-y-0.5 border-t border-border/70 pt-2">
          {renderMenuItems()}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Open profile menu for ${user.name}`}
        onClick={() => {
          setError(null);
          setOpen((value) => !value);
        }}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card/70 py-1 pr-2.5 pl-1 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          open && "border-primary/30 bg-primary/5"
        )}
      >
        <UserAvatar
          name={user.name}
          image={user.image}
          decorative
          className="size-8 text-xs"
        />
        <span className="hidden max-w-28 truncate lg:inline">{user.name}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Profile menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-border/70 bg-popover p-1.5 text-popover-foreground shadow-pm-float"
        >
          <div className="px-2 pt-1.5 pb-2.5">{renderUserSummary(true)}</div>
          <div className="mb-1 h-px bg-border/80" />
          <div className="space-y-0.5">{renderMenuItems()}</div>
        </div>
      )}
    </div>
  );
}
