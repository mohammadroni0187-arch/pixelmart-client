import { Suspense } from "react";
import type { Metadata } from "next";

import { ProfileView } from "@/components/profile/profile-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "My Profile | PixelMart",
  description:
    "View your PixelMart account details and open your role dashboard.",
};

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <ProfileView />
    </Suspense>
  );
}
