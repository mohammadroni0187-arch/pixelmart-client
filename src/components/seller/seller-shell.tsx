"use client";

import type { ReactNode } from "react";
import {
  ChartLine,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  Wallet,
} from "lucide-react";

import {
  DashboardErrorPanel,
  DashboardShell,
  DashboardShellSkeleton,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const sellerNav: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/seller",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/seller",
  },
  {
    label: "My Products",
    href: "/seller/products",
    icon: Package,
    isActive: (pathname) =>
      pathname === "/seller/products" ||
      /^\/seller\/products\/[^/]+\/edit$/.test(pathname),
  },
  {
    label: "Add New Product",
    href: "/seller/products/new",
    icon: Plus,
    isActive: (pathname) => pathname === "/seller/products/new",
  },
  {
    label: "Sales & Earnings",
    href: "/seller/sales",
    icon: ChartLine,
    isActive: (pathname) => pathname === "/seller/sales",
  },
  {
    label: "Earnings",
    href: "/seller/earnings",
    icon: Wallet,
    isActive: (pathname) => pathname === "/seller/earnings",
  },
  {
    label: "Customer Reviews",
    href: "/seller/reviews",
    icon: MessageSquare,
    isActive: (pathname) => pathname === "/seller/reviews",
  },
];

/** Loading frame for seller routes, backed by the shared dashboard skeleton. */
export function SellerShellSkeleton() {
  return <DashboardShellSkeleton />;
}

/**
 * Shared frame for every /seller route, backed by the shared DashboardShell.
 * Enforces the real Better Auth session: signed-out visitors are sent to
 * /login with a return path, and only approved seller accounts (role
 * "seller", granted by admin application approval) can see seller tools.
 * Backend seller APIs enforce the same rule independently.
 */
export function SellerShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="seller"
      description="Manage your digital products, upload new files and track real sales and earnings."
      items={sellerNav}
    >
      {children}
    </DashboardShell>
  );
}

/** Shared retry panel used by seller views when a request fails. */
export function SellerErrorPanel({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <DashboardErrorPanel title={title} message={message} onRetry={onRetry} />
  );
}
