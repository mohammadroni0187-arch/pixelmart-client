import { Suspense, type ReactNode } from "react";

import { BuyerShell } from "@/components/buyer/buyer-shell";
import { DashboardShellSkeleton } from "@/components/dashboard/dashboard-shell";

/**
 * Alias layout for the assignment-compatible `/dashboard/buyer/*` routes.
 * It renders the exact same BuyerShell (session gate, role check, sidebar)
 * as the canonical `/buyer` routes so both URL shapes stay in sync.
 */
export default function DashboardBuyerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <BuyerShell>{children}</BuyerShell>
    </Suspense>
  );
}
