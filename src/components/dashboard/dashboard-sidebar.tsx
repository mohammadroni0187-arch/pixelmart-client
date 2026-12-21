"use client";

import Link from "next/link";
import {
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";
import { getRoleLabel, type DashboardRole } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
}

interface RoleMeta {
  icon: LucideIcon;
  home: string;
  blurb: string;
  iconClassName: string;
}

const ROLE_META: Record<DashboardRole, RoleMeta> = {
  buyer: {
    icon: ShoppingBag,
    home: "/buyer",
    blurb: "Orders, downloads & cart",
    iconClassName: "bg-primary text-primary-foreground",
  },
  seller: {
    icon: Store,
    home: "/seller",
    blurb: "Catalog, uploads & earnings",
    iconClassName: "bg-emerald-600 text-white",
  },
  admin: {
    icon: ShieldCheck,
    home: "/admin",
    blurb: "Review queue & moderation",
    iconClassName: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
  },
};

export interface DashboardSidebarProps {
  role: DashboardRole;
  user: {
    name: string;
    email?: string;
    role?: string;
    image?: string | null;
  };
  items: readonly DashboardNavItem[];
  pathname: string;
  /** Called when a sidebar link is chosen (closes the mobile drawer). */
  onNavigate?: () => void;
  /** Present only in the mobile drawer so it can show a close button. */
  onClose?: () => void;
}

/**
 * Role-aware dashboard sidebar rendered by the shared DashboardShell.
 * Buyer, Seller and Admin each pass their own navigation items; the frame,
 * account summary and footer links stay consistent across dashboards.
 */
export function DashboardSidebar({
  role,
  user,
  items,
  pathname,
  onNavigate,
  onClose,
}: DashboardSidebarProps) {
  const meta = ROLE_META[role];
  const RoleIcon = meta.icon;
  const roleLabel = getRoleLabel(role);
  const userRoleLabel = getRoleLabel(user.role);

  return (
    <div className="flex h-full min-h-0 flex-col gap-5 overflow-y-auto p-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={meta.home}
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl",
              meta.iconClassName
            )}
          >
            <RoleIcon aria-hidden="true" className="size-4.5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold leading-5">
              {roleLabel} Dashboard
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {meta.blurb}
            </span>
          </span>
        </Link>

        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close dashboard menu"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="rounded-2xl border bg-muted/30 p-3">
        <div className="flex items-center gap-3">
          <UserAvatar
            name={user.name}
            image={user.image}
            decorative
            className="size-10 text-sm"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            {user.email && (
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            )}
          </div>
        </div>
        <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border bg-background px-2 py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
          <UserRound aria-hidden="true" className="size-3" />
          {userRoleLabel} account
        </span>
      </div>

      <nav aria-label={`${roleLabel} dashboard sections`} className="min-w-0">
        <p className="px-2 pb-2 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {roleLabel} sections
        </p>
        <ul className="space-y-1">
          {items.map((item) => {
            const active = item.isActive(pathname);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    active
                      ? "bg-foreground text-background shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-1 border-t pt-4">
        <Link
          href="/profile"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <UserRound aria-hidden="true" className="size-4 shrink-0" />
          My Profile
        </Link>
        <Link
          href="/products"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
          Browse storefront
        </Link>
      </div>
    </div>
  );
}
