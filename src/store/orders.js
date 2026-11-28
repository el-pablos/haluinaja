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
import { readCommercePart, writeCommercePart, writeCommerce, priceFor } from './commerce.js';
import { CART_CHANGE, getCartByShop, readCartState } from './cart.js';
import { addDebit, notifyWallet, readWalletState } from './wallet.js';
import { getShopName } from './catalogue.js';

const KEY = 'haluinaja:orders:v1';
const ORDERS_CHANGE = 'haluinaja:orders:change';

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
function readState(strict = false, commerce) {
  try {
    const stored = readCommercePart('orderBook', KEY, commerce);
    if (stored === null) return clone(EMPTY_STATE);
    const state = Array.isArray(stored) ? { orders: stored } : stored;
    if (!Array.isArray(state.orders) || (strict && state.orders.some(order => !isValidOrder(order)))) {
      throw new Error('Invalid order storage');
    }
    return { ...state, orders: state.orders.filter(isValidOrder).map(normalizeOrder)
      .sort((a, b) => b.createdAt - a.createdAt) };
  } catch (error) {
    if (strict) throw error;
    return clone(EMPTY_STATE);
  }
}

/**
 * Persist orders and notify listeners.
 * @param {{orders:Array}} state
 */
function writeState(state) {
  try {
    writeCommercePart('orderBook', KEY, state);
  } catch { return false; }
  window.dispatchEvent(new CustomEvent(ORDERS_CHANGE));
  return true;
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
  let status = ORDER_STATUSES.includes(order.status) ? order.status : 'unpaid';
  if (order.paid === true && status !== 'cancelled') {
    if (status === 'unpaid') status = 'packed';
    // Old payments lack an explicit progression timestamp; repair the label only.
    if (Number.isFinite(order.paidAt)) {
      const elapsed = now - order.paidAt;
      const simulated = elapsed >= 60_000 ? 'arrived' : elapsed >= 20_000 ? 'shipped' : 'packed';
      if (STATUS_INDEX[simulated] > STATUS_INDEX[status]) status = simulated;
    }
  }
  return {
    ...order,
    id: order.id,
    items: order.items,
    total: Number.isFinite(Number(order.total)) ? Math.trunc(order.total) : 0,
    shopId: typeof order.shopId === 'string' ? order.shopId : null,
    shopName: typeof order.shopName === 'string' ? order.shopName : null,
    status,
    createdAt: Number.isFinite(Number(order.createdAt)) ? Number(order.createdAt) : now,
    updatedAt: Number.isFinite(Number(order.updatedAt)) ? Number(order.updatedAt) : now,
    paid: order.paid === true,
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
function makeOrder({ items, total, shopId = null, shopName = null, paid = false } = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const safeTotal = Number.isFinite(Number(total)) ? Math.trunc(total) : 0;
  const now = Date.now();
  return {
    id: makeOrderId(),
    items: safeItems,
    total: safeTotal,
    shopId: typeof shopId === 'string' ? shopId : null,
    shopName: typeof shopName === 'string' ? shopName : null,
    status: paid ? 'packed' : 'unpaid',
    ...(paid ? { paidAt: now } : {}),
    createdAt: now,
    updatedAt: now,
    paid: !!paid,
  };
}

export function createOrder(details) {
  const order = makeOrder(details);
  const state = readState(true);
  state.orders.unshift(order);
  return writeState(state) ? order : null;
}

/** Create a single durable checkout snapshot: cart, debit, and orders. */
export function payCheckout(items, { total, id = makeOrderId(), fromCart = true } = {}) {
  let wallet;
  try {
    const commerce = readCartState(true);
    wallet = readWalletState(true, commerce);
    if (wallet.transactions.some(tx => tx.type === 'spend' && tx.orderId === id)) return { status: 'paid' };
    const quantities = new Map();
    const priced = items.map(item => {
      const priceIdr = priceFor(item);
      const current = fromCart && commerce.items.find(line => line.id === item.id);
      if (!priceIdr || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || quantities.has(item.id) ||
          (fromCart && (!current || current.quantity < item.quantity || current.productId !== item.productId ||
            current.shopId !== item.shopId || current.addedAt !== item.addedAt ||
            JSON.stringify(current.variantSelections) !== JSON.stringify(item.variantSelections)))) {
        return null;
      }
      quantities.set(item.id, item.quantity);
      return { ...item, priceIdr };
    });
    if (!Number.isSafeInteger(total) || total <= 0 || priced.includes(null) ||
        priced.reduce((sum, line) => sum + line.priceIdr * line.quantity, 0) !== total) return { status: 'changed' };
    const groups = Object.entries(getCartByShop(priced));
    if (!addDebit(wallet, total, id, `Pembayaran simulasi · ${groups.length} pesanan`)) return { status: 'insufficient' };
    const orderBook = readState(true, commerce);
    const paidOrders = groups.map(([shopId, lines]) => ({
      ...makeOrder({ shopId, shopName: getShopName(shopId), paid: true, items: lines,
        total: lines.reduce((sum, line) => sum + line.priceIdr * line.quantity, 0) }),
      checkoutId: id,
    }));
    const remaining = fromCart ? commerce.items.map(line => ({
      ...line, quantity: line.quantity - (quantities.get(line.id) ?? 0),
    })).filter(line => line.quantity > 0) : commerce.items;
    // ponytail: localStorage provides one-key atomic writes, not cross-tab isolation.
    writeCommerce({ ...commerce, items: remaining, wallet, orderBook: {
      ...orderBook, orders: [...paidOrders, ...orderBook.orders],
    } });
  } catch { return { status: 'storage' }; }
  if (fromCart) window.dispatchEvent(new CustomEvent(CART_CHANGE));
  notifyWallet(wallet.balance);
  window.dispatchEvent(new CustomEvent(ORDERS_CHANGE));
  return { status: 'paid' };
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
  const state = readState(true);
  const order = state.orders.find((o) => o.id === id);
  if (!order) return null;
  if (!order.paid) return order; // an unpaid order cannot enter fulfilment
  const currentIdx = STATUS_INDEX[order.status];
  if (currentIdx === undefined) return null; // cancelled or unknown
  if (currentIdx >= STATUS_INDEX.arrived) return order; // already arrived
  order.status = ORDER_STATUSES[currentIdx + 1];
  order.updatedAt = Date.now();
  return writeState(state) ? order : null;
}

/**
 * Cancel an order. Only orders that have not yet `arrived` may be cancelled.
 *
 * @param {string} id
 * @returns {Object|null} The updated order, or null if not found / already arrived.
 */
export function cancelOrder(id) {
  if (typeof id !== 'string') return null;
  const state = readState(true);
  const order = state.orders.find((o) => o.id === id);
  if (!order) return null;
  if (order.status === 'arrived') return null;
  if (order.status === 'cancelled') return order; // idempotent
  order.status = 'cancelled';
  order.updatedAt = Date.now();
  return writeState(state) ? order : null;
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
