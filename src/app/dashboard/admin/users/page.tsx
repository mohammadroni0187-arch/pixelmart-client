import type { Metadata } from "next";

import { AdminUsersView } from "@/components/admin/admin-users-view";

export const metadata: Metadata = {
  title: "Users | PixelMart Admin Dashboard",
  description:
    "Search accounts, change roles and block or unblock users on PixelMart.",
};

/** Alias of `/admin/users` for `/dashboard/admin/users`. */
export default function DashboardAdminUsersPage() {
  return (
    <section aria-labelledby="admin-users-heading" className="space-y-5">
      <div>
        <h2
          id="admin-users-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Users
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every account on the platform. Change a role to grant seller or admin
          access, or block an account to revoke its access immediately.
        </p>
      </div>
      <AdminUsersView />
    </section>
  );
}
