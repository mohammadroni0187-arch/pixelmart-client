"use client";

import { useState, type FormEvent } from "react";
import {
  Ban,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DashboardEmptyState,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import {
  DashboardErrorPanel,
  DashboardNotice,
} from "@/components/dashboard/dashboard-shell";
import { usePagedList } from "@/hooks/use-paged-list";
import { AdminAuthError, AdminForbiddenError } from "@/lib/admin";
import {
  blockUser,
  fetchAdminUsers,
  setUserRole,
  unblockUser,
  type AdminRole,
  type AdminUser,
} from "@/lib/admin-management";
import { authClient } from "@/lib/auth-client";

const PAGE_SIZE = 20;
const ROLE_OPTIONS: readonly AdminRole[] = ["admin", "seller", "buyer"];

const ROLE_BADGE: Record<AdminRole, string> = {
  admin: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  seller: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  buyer: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
};

type Feedback = { tone: "success" | "error"; text: string } | null;

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Admin → Users: search, filter and moderate every account on the platform.
 *
 * Role changes, blocking and unblocking all go through the session-scoped
 * `/api/admin/users` endpoints; the server additionally refuses to let an
 * admin demote or block their own account or the last remaining admin, and
 * surfaces those rules as readable errors here.
 */
export function AdminUsersView() {
  const { data: session } = authClient.useSession();
  const currentUser = session?.user;

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [forbidden, setForbidden] = useState<string | null>(null);

  const filterKey = `${search}:${role}:${status}:${currentUser?.id ?? ""}`;

  const list = usePagedList<AdminUser>(
    ({ page, signal }) =>
      fetchAdminUsers({
        page,
        limit: PAGE_SIZE,
        search,
        role,
        status,
        signal,
      }),
    { key: filterKey }
  );

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setSearch(searchInput.trim());
    list.setPage(1);
  };

  const isLoading = list.state.status === "loading";

  const changeRole = async (user: AdminUser, nextRole: AdminRole) => {
    if (busyId) return;
    setBusyId(user._id);
    setFeedback(null);
    const toastId = toast.loading(`Changing ${user.name}'s role…`);
    try {
      const message = await setUserRole(user._id, nextRole);
      setFeedback({
        tone: "success",
        text: `${user.name} — ${message}`,
      });
      toast.success(`${user.name} — ${message}`, { id: toastId });
      list.retry();
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not change this user's role.";
      toast.error(errorMessage, { id: toastId });
      if (cause instanceof AdminAuthError || cause instanceof AdminForbiddenError) {
        setForbidden(cause.message);
        return;
      }
      setFeedback({
        tone: "error",
        text: errorMessage,
      });
    } finally {
      setBusyId(null);
    }
  };

  const toggleBlocked = async (user: AdminUser) => {
    if (busyId) return;
    setBusyId(user._id);
    setFeedback(null);
    const toastId = toast.loading(
      user.isBlocked
        ? `Unblocking ${user.name}…`
        : `Blocking ${user.name}…`
    );
    try {
      const message = user.isBlocked
        ? await unblockUser(user._id)
        : await blockUser(user._id);
      setFeedback({ tone: "success", text: `${user.name} — ${message}` });
      toast.success(`${user.name} — ${message}`, { id: toastId });
      list.retry();
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Could not update this account.";
      toast.error(errorMessage, { id: toastId });
      if (cause instanceof AdminAuthError || cause instanceof AdminForbiddenError) {
        setForbidden(cause.message);
        return;
      }
      setFeedback({
        tone: "error",
        text: errorMessage,
      });
    } finally {
      setBusyId(null);
    }
  };

  if (forbidden) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <ShieldOff
          aria-hidden="true"
          className="mx-auto size-8 text-muted-foreground"
        />
        <h2 className="mt-4 text-xl font-semibold">Admin access only</h2>
        <p className="mt-2 text-sm text-muted-foreground">{forbidden}</p>
      </div>
    );
  }

  if (list.state.status === "error") {
    return (
      <DashboardErrorPanel
        title="Couldn't load users"
        message={list.state.message}
        onRetry={list.retry}
      />
    );
  }

  if (list.state.status === "loading") {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="rounded-2xl border bg-card p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-8 w-16 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-3 w-28 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-20 w-full animate-pulse rounded-2xl border bg-card"
          />
        ))}
      </div>
    );
  }

  const { rows: users, total, totalPages, page } = list.state;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardStatCard
          label="Accounts found"
          value={total}
          hint="Matching the current filters"
          icon={UserRound}
        />
        <DashboardStatCard
          label="On this page"
          value={users.length}
          hint={`Page ${page} of ${Math.max(1, totalPages)}`}
          icon={UserRound}
          accent="primary"
        />
        <DashboardStatCard
          label="Blocked accounts"
          value={users.filter((user) => user.isBlocked).length}
          hint="On the current page"
          icon={Ban}
          accent="warning"
        />
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4"
        onSubmit={applyFilters}
      >
        <div className="min-w-56 flex-1 space-y-1.5">
          <label htmlFor="admin-user-search" className="text-sm font-medium">
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="admin-user-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name or email"
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-user-role" className="text-sm font-medium">
            Role
          </label>
          <select
            id="admin-user-role"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              list.setPage(1);
            }}
            className="h-9 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="">All roles</option>
            {ROLE_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-user-status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="admin-user-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              list.setPage(1);
            }}
            className="h-9 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        <Button type="submit" size="sm">
          <Search aria-hidden="true" />
          Apply
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={list.retry}
        >
          <RefreshCw aria-hidden="true" />
          Refresh
        </Button>
      </form>

      {feedback && (
        <DashboardNotice tone={feedback.tone}>
          <p>{feedback.text}</p>
        </DashboardNotice>
      )}

      {users.length === 0 ? (
        <DashboardEmptyState
          icon={UserRound}
          title="No accounts match these filters"
          description="Try a different search term, or clear the role and status filters to see every account on the platform."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setRole("");
                setStatus("");
                list.setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-xs">
          <table className="w-full min-w-[46rem] text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-4 py-3">
                  Account
                </th>
                <th scope="col" className="px-4 py-3">
                  Role
                </th>
                <th scope="col" className="px-4 py-3">
                  Joined
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = currentUser?.id === user._id;
                const busy = busyId === user._id;

                return (
                  <tr
                    key={user._id}
                    className="border-b last:border-b-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={user.name}
                          image={user.image}
                          decorative
                          className="size-9 text-xs"
                        />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-medium">
                            <span className="truncate">{user.name}</span>
                            {isSelf && (
                              <Badge variant="outline" className="text-[0.65rem]">
                                You
                              </Badge>
                            )}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <select
                        aria-label={`Role for ${user.name}`}
                        value={user.role}
                        disabled={busy || isSelf}
                        onChange={(event) =>
                          void changeRole(
                            user,
                            event.target.value as AdminRole
                          )
                        }
                        className={`h-8 rounded-lg border px-2 text-xs font-medium ${ROLE_BADGE[user.role]}`}
                      >
                        {ROLE_OPTIONS.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-4 py-3">
                      {user.isBlocked ? (
                        <Badge
                          variant="outline"
                          className="border-destructive/30 bg-destructive/10 text-destructive"
                        >
                          Blocked
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        >
                          Active
                        </Badge>
                      )}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant={user.isBlocked ? "outline" : "destructive"}
                        size="sm"
                        disabled={busy || isSelf}
                        title={
                          isSelf
                            ? "You cannot block your own account."
                            : undefined
                        }
                        onClick={() => void toggleBlocked(user)}
                      >
                        {busy ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="animate-spin"
                          />
                        ) : user.isBlocked ? (
                          <CheckCircle2 aria-hidden="true" />
                        ) : (
                          <Ban aria-hidden="true" />
                        )}
                        {user.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="User pagination"
          className="flex items-center justify-between gap-4"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => list.setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => list.setPage(page + 1)}
          >
            Next
          </Button>
        </nav>
      )}

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="size-3.5" />
        Blocking revokes every active session immediately; the last remaining
        admin can never be demoted or blocked.
      </p>
    </div>
  );
}
