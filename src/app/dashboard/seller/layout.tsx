import { Suspense, type ReactNode } from "react";

import {
  SellerShell,
  SellerShellSkeleton,
} from "@/components/seller/seller-shell";

/**
 * Alias layout for the assignment-compatible `/dashboard/seller/*` routes.
 * Renders the same SellerShell (session gate, role check, sidebar) as the
 * canonical `/seller` routes.
 */
export default function DashboardSellerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<SellerShellSkeleton />}>
      <SellerShell>{children}</SellerShell>
    </Suspense>
  );
}
