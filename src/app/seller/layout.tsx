import { Suspense, type ReactNode } from "react";

import {
  SellerShell,
  SellerShellSkeleton,
} from "@/components/seller/seller-shell";

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SellerShellSkeleton />}>
      <SellerShell>{children}</SellerShell>
    </Suspense>
  );
}
