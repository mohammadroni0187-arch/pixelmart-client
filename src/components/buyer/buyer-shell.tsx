"use client";

import type { ReactNode } from "react";
import {
  FolderDown,
  LayoutDashboard,
  MessageSquare,
  ReceiptText,
  ShoppingCart,
} from "lucide-react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const buyerNav: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/buyer",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/buyer",
  },
  {
    label: "My Orders",
    href: "/buyer/orders",
    icon: ReceiptText,
    isActive: (pathname) =>
      pathname === "/buyer/orders" ||
      /^\/buyer\/orders\/[^/]+$/.test(pathname),
  },
  {
    label: "Downloads",
    href: "/buyer/downloads",
    icon: FolderDown,
    isActive: (pathname) => pathname === "/buyer/downloads",
  },
  {
    label: "My Reviews",
    href: "/buyer/reviews",
    icon: MessageSquare,
    isActive: (pathname) => pathname === "/buyer/reviews",
  },
  {
    label: "My Cart",
    href: "/buyer/cart",
    icon: ShoppingCart,
    isActive: (pathname) => pathname === "/buyer/cart",
  },
];

/** Shared layout for every /buyer route (buyer role only). */
export function BuyerShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="buyer"
      description="Track your orders, download your paid products and manage your cart."
      items={buyerNav}
    >
      {children}
    </DashboardShell>
  );
}
