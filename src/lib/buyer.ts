/**
 * Client-side helpers that derive Buyer dashboard data from the existing
 * buyer-only APIs:
 *   GET ${NEXT_PUBLIC_API_URL}/api/orders  (paginated)
 *   GET ${NEXT_PUBLIC_API_URL}/api/cart
 *
 * No aggregate buyer dashboard endpoint exists yet, so the dashboard fetches
 * every order page and folds the real records on the client.
 */
import {
  fetchOrders,
  type Order,
} from "@/lib/orders";

/** Page size used while walking GET /api/orders (server clamps to 1–50). */
export const BUYER_ORDER_PAGE_SIZE = 50;

/** Safety cap so a malformed pagination payload cannot loop forever. */
const MAX_ORDER_PAGES = 40;

export interface PurchasedItem {
  key: string;
  productId: string;
  orderId: string;
  tranId: string;
  title: string;
  category: string;
  price: number;
  currency: string;
  purchasedAt: string;
  sellerId: string;
}

export interface BuyerStats {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  totalSpent: number;
  currency: string;
  purchasedCount: number;
}

function timestamp(value: string | undefined): number {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/** Only paid orders grant downloads (enforced again by the backend). */
export function isPaidOrder(order: Order): boolean {
  return order.orderStatus === "paid" && order.paymentStatus === "paid";
}

/**
 * Fetches every page of the signed-in buyer's orders and returns them sorted
 * newest first. Throws the same OrderAuthError / OrderForbiddenError as
 * fetchOrders so callers can handle session expiry consistently.
 */
export async function fetchAllBuyerOrders(
  signal?: AbortSignal
): Promise<Order[]> {
  const first = await fetchOrders(1, BUYER_ORDER_PAGE_SIZE, signal);
  const orders: Order[] = [...first.orders];

  const totalPages = Math.min(
    Math.max(1, first.pagination?.totalPages ?? 1),
    MAX_ORDER_PAGES
  );

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchOrders(page, BUYER_ORDER_PAGE_SIZE, signal);
    if (next.orders.length === 0) break;
    orders.push(...next.orders);
  }

  return orders.sort(
    (a, b) => timestamp(b.createdAt) - timestamp(a.createdAt)
  );
}

/** Flattens every item from paid orders into downloadable purchase records. */
export function getPurchasedItems(orders: Order[]): PurchasedItem[] {
  const items: PurchasedItem[] = [];

  for (const order of orders) {
    if (!isPaidOrder(order)) continue;

    for (const item of order.items) {
      items.push({
        key: `${order._id}:${item.productId}`,
        productId: item.productId,
        orderId: order._id,
        tranId: order.tranId,
        title: item.title,
        category: item.category,
        price: item.price,
        currency: item.currency || order.currency || "USD",
        purchasedAt:
          order.payment.validatedAt || order.createdAt || order.updatedAt,
        sellerId: item.sellerId,
      });
    }
  }

  return items.sort(
    (a, b) => timestamp(b.purchasedAt) - timestamp(a.purchasedAt)
  );
}

/** Real totals derived from the buyer's order documents. */
export function getBuyerStats(orders: Order[]): BuyerStats {
  const paid = orders.filter(isPaidOrder);
  const firstCurrency =
    paid[0]?.currency || orders[0]?.currency || "USD";

  const totalSpent = paid.reduce(
    (sum, order) =>
      sum + (Number.isFinite(order.totalAmount) ? order.totalAmount : 0),
    0
  );

  const purchasedCount = paid.reduce(
    (count, order) => count + order.items.length,
    0
  );

  return {
    totalOrders: orders.length,
    paidOrders: paid.length,
    pendingOrders: orders.filter((order) => order.orderStatus === "pending")
      .length,
    totalSpent,
    currency: firstCurrency,
    purchasedCount,
  };
}
