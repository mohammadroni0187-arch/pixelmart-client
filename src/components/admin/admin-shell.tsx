"use client";

import type { ReactNode } from "react";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Package,
  UserCheck,
  Users,
} from "lucide-react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const adminNav: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/admin",
  },
  {
    label: "Pending Products",
    href: "/admin/products",
    icon: ClipboardList,
    isActive: (pathname) => pathname === "/admin/products",
  },
  {
    label: "Seller Applications",
    href: "/admin/seller-applications",
    icon: UserCheck,
    isActive: (pathname) => pathname === "/admin/seller-applications",
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: Users,
    isActive: (pathname) => pathname === "/admin/users",
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: Package,
    isActive: (pathname) => pathname === "/admin/orders",
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
    isActive: (pathname) => pathname === "/admin/payments",
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: MessageSquare,
    isActive: (pathname) => pathname === "/admin/reviews",
  },
];

/** Shared layout for every /admin route (admin role only). */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="admin"
      description="Monitor real marketplace analytics, moderate products and reviews, and manage users, orders and payments."
      items={adminNav}
    >
      {children}
    </DashboardShell>
  );
}
