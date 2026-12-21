"use client";

import type { ReactNode } from "react";
import {
  ClipboardList,
  LayoutDashboard,
  UserCheck,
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
];

/** Shared layout for every /admin route (admin role only). */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="admin"
      description="Review pending product submissions and seller applications from real marketplace data."
      items={adminNav}
    >
      {children}
    </DashboardShell>
  );
}
