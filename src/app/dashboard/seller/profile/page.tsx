import { Suspense } from "react";
import type { Metadata } from "next";

import { ProfileView } from "@/components/profile/profile-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Seller Profile | PixelMart",
  description:
    "Manage your display name, avatar, phone number and creator bio on PixelMart.",
};

/** Alias of `/profile` for `/dashboard/seller/profile`. */
export default function DashboardSellerProfilePage() {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading profile" className="space-y-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      }
    >
      <ProfileView />
    </Suspense>
  );
}
