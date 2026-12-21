/**
 * Role → dashboard mapping shared by the navbar profile menu, the profile page,
 * and the shared dashboard shell. The role always comes from the real Better
 * Auth session user; the backend enforces the same role rules on every API.
 */
export type DashboardRole = "buyer" | "seller" | "admin";

export const DASHBOARD_PATHS: Record<DashboardRole, string> = {
  buyer: "/buyer",
  seller: "/seller",
  admin: "/admin",
};

export function isDashboardRole(role: unknown): role is DashboardRole {
  return role === "buyer" || role === "seller" || role === "admin";
}

export function getDashboardPath(role: unknown): string {
  return isDashboardRole(role) ? DASHBOARD_PATHS[role] : "/";
}

export function getRoleLabel(role: unknown): string {
  if (role === "buyer") return "Buyer";
  if (role === "seller") return "Seller";
  if (role === "admin") return "Admin";
  return "Member";
}
