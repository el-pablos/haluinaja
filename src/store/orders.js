/**
 * HaluinAja — Orders store
 *
 * Persists the user's parody orders to localStorage under `haluinaja:orders:v1`.
 *
 * Order shape:
 * ```js
 * {
 *   id: string,             // order id (e.g. "INV-20261128-AB12")
 *   items: Array,           // snapshot of cart lines at checkout
 *   total: number,          // IDR integer grand total
 *   shopId: string|null,    // shop this order was placed with
 *   shopName: string|null,  // display name of the shop
 *   status: string,         // one of ORDER_STATUSES
 *   createdAt: number,      // epoch ms
 *   updatedAt: number,      // epoch ms of last status change
 *   paid: boolean,          // whether the wallet was charged
 * }
 * ```
 *
 * Status lifecycle: `unpaid → packed → shipped → arrived`.
 * An order may move to `cancelled` from any non-arrived state.
 *
 * @module src/store/orders
 */

/** localStorage key. */
const KEY = 'haluinaja:orders:v1';

/**
 * Ordered list of order statuses in the fulfilment pipeline.
 * @type {string[]}
 */
export const ORDER_STATUSES = ['unpaid', 'packed', 'shipped', 'arrived', 'cancelled'];

/** Forward-pipeline indices (cancelled handled separately). */
const STATUS_INDEX = { unpaid: 0, packed: 1, shipped: 2, arrived: 3 };

/** Indonesian status labels. */
export const STATUS_LABELS = {
  unpaid: 'Belum dibayar',
  packed: 'Dikemas',
  shipped: 'Dikirim',
  arrived: 'Tiba',
  cancelled: 'Dibatalkan',
};

/** Empty seed state. */
const EMPTY_STATE = { orders: [] };

/**
 * Read & parse persisted orders, newest first.
 * @returns {{orders:Array}}
 */
function readState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const orders = Array.isArray(parsed?.orders)
        ? parsed.orders.filter(isValidOrder).map(normalizeOrder)
        : Array.isArray(parsed) // tolerate legacy bare-array shape
          ? parsed.filter(isValidOrder).map(normalizeOrder)
          : [];
      orders.sort((a, b) => b.createdAt - a.createdAt);
      return { orders };
    }
  } catch {
    /* fall through */
  }
  return clone(EMPTY_STATE);
}

/**
 * Persist orders and notify listeners.
 * @param {{orders:Array}} state
 */
function writeState(state) {
  try {
    const persisted = {
      orders: state.orders.slice().sort((a, b) => a.createdAt - b.createdAt),
    };
    localStorage.setItem(KEY, JSON.stringify(persisted));
    window.dispatchEvent(new CustomEvent('haluinaja:orders:change'));
  } catch {
    /* storage unavailable */
  }
}

/** Clone helper. */
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Structural validation for a persisted order. */
function isValidOrder(order) {
  return (
    order &&
    typeof order === 'object' &&
    typeof order.id === 'string' &&
    Array.isArray(order.items) &&
    typeof order.status === 'string'
  );
}

/** Coerce a raw order into a well-formed object. */
function normalizeOrder(order) {
  const now = Date.now();
  const status = ORDER_STATUSES.includes(order.status) ? order.status : 'unpaid';
  return {
    id: order.id,
    items: order.items,
    total: Number.isFinite(Number(order.total)) ? Math.trunc(order.total) : 0,
    shopId: typeof order.shopId === 'string' ? order.shopId : null,
    shopName: typeof order.shopName === 'string' ? order.shopName : null,
    status,
    createdAt: Number.isFinite(Number(order.createdAt)) ? Number(order.createdAt) : now,
    updatedAt: Number.isFinite(Number(order.updatedAt)) ? Number(order.updatedAt) : now,
    paid: !!order.paid,
  };
}

/** Generate a human-readable, unique-ish order id. */
function makeOrderId() {
  const d = new Date();
  const ymd =
    d.getFullYear().toString() +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${ymd}-${suffix}`;
}

/**
 * Create a new order.
 *
 * @param {Object} details
 * @param {Array}  details.items    - Cart line snapshots.
 * @param {number} details.total    - Grand total in IDR.
 * @param {string} [details.shopId] - Owning shop id.
 * @param {string} [details.shopName]- Shop display name.
 * @param {boolean} [details.paid]  - Whether the wallet was charged.
 * @returns {Object} The created order.
 */
export function createOrder({ items, total, shopId = null, shopName = null, paid = false } = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const safeTotal = Number.isFinite(Number(total)) ? Math.trunc(total) : 0;
  const now = Date.now();
  const order = {
    id: makeOrderId(),
    items: safeItems,
    total: safeTotal,
    shopId: typeof shopId === 'string' ? shopId : null,
    shopName: typeof shopName === 'string' ? shopName : null,
    status: 'unpaid',
    createdAt: now,
    updatedAt: now,
    paid: !!paid,
  };
  const state = readState();
  state.orders.push(order);
  writeState(state);
  return order;
}

/**
 * Get all orders, newest first.
 * @returns {Object[]}
 */
export function getOrders() {
  return readState().orders;
}

/**
 * Get orders filtered by status (or all when status is falsy/'all').
 * @param {string} status - One of ORDER_STATUSES, 'all', or falsy.
 * @returns {Object[]}
 */
export function getOrdersByStatus(status) {
  if (!status || status === 'all') return getOrders();
  if (!ORDER_STATUSES.includes(status)) return [];
  return readState().orders.filter((o) => o.status === status);
}

/** Find a single order by id. */
export function getOrder(id) {
  if (typeof id !== 'string') return null;
  return readState().orders.find((o) => o.id === id) || null;
}

/** Total order count. */
export function getOrderCount() {
  return readState().orders.length;
}

/** Status label for a status key. */
export function getStatusLabel(status) {
  return STATUS_LABELS[status] || status;
}

/** Status tabs in display order. */
export function getStatusTabs() {
  return ORDER_STATUSES.map((id) => ({ id, label: STATUS_LABELS[id] }));
}

/**
 * Advance an order to the next status in the pipeline
 * (unpaid → packed → shipped → arrived). No-op once `arrived` or `cancelled`.
 *
 * @param {string} id
 * @returns {Object|null} The updated order, or null if not found / terminal.
 */
export function advanceStatus(id) {
  if (typeof id !== 'string') return null;
  const state = readState();
  const order = state.orders.find((o) => o.id === id);
  if (!order) return null;
  const currentIdx = STATUS_INDEX[order.status];
  if (currentIdx === undefined) return null; // cancelled or unknown
  if (currentIdx >= STATUS_INDEX.arrived) return order; // already arrived
  order.status = ORDER_STATUSES[currentIdx + 1];
  order.updatedAt = Date.now();
  writeState(state);
  return order;
}

/**
 * Cancel an order. Only orders that have not yet `arrived` may be cancelled.
 *
 * @param {string} id
 * @returns {Object|null} The updated order, or null if not found / already arrived.
 */
export function cancelOrder(id) {
  if (typeof id !== 'string') return null;
  const state = readState();
  const order = state.orders.find((o) => o.id === id);
  if (!order) return null;
  if (order.status === 'arrived') return null;
  if (order.status === 'cancelled') return order; // idempotent
  order.status = 'cancelled';
  order.updatedAt = Date.now();
  writeState(state);
  return order;
}

/** Wipe all orders. */
export function resetOrders() {
  writeState(clone(EMPTY_STATE));
}

export default {
  ORDER_STATUSES,
  STATUS_LABELS,
  createOrder,
  getOrders,
  getOrder,
  getOrdersByStatus,
  getOrderCount,
  getStatusLabel,
  getStatusTabs,
  advanceStatus,
  cancelOrder,
  resetOrders,
};
