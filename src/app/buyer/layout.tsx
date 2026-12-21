import { Suspense, type ReactNode } from "react";

import { BuyerShell } from "@/components/buyer/buyer-shell";
import { DashboardShellSkeleton } from "@/components/dashboard/dashboard-shell";

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <BuyerShell>{children}</BuyerShell>
    </Suspense>
  );
}
