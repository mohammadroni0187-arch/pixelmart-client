import { Suspense, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { DashboardShellSkeleton } from "@/components/dashboard/dashboard-shell";

/**
 * Alias layout for the assignment-compatible `/dashboard/admin/*` routes.
 * Renders the same AdminShell (session gate, role check, sidebar) as the
 * canonical `/admin` routes.
 */
export default function DashboardAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
