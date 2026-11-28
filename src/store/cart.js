/**
 * HaluinAja — Cart store
 *
 * Persists the shopping cart to localStorage under `haluinaja:v1`.
 *
 * Cart item shape (per task spec):
 * ```js
 * {
 *   id: string,                 // stable line id: productId + variant fingerprint
 *   productId: string,          // catalogue product id
 *   variantSelections: string[],// selected option names, one per variant dimension
 *   quantity: number,           // positive integer (>= 1)
 *   shopId: string,             // owning shop id (denormalised for grouping)
 *   addedAt: number,            // epoch ms when first added; null for legacy lines
 * }
 * ```
 *
 * The same product with different variant selections is a separate line.
 * Adding the same productId + variantSelections merges by incrementing quantity.
 *
 * Price is NOT stored on the line (it lives in the catalogue); getCartTotal
 * accepts a resolver so the cart module stays decoupled from the data shape.
 *
 * @module src/store/cart
 */

/** localStorage key (shared app state bucket). */
import { readCommerce, writeCommerce } from './commerce.js';

export const CART_CHANGE = 'haluinaja:cart:change';
export const MAX_CART_QUANTITY = 99;

/** Storage shape: `{ items: CartItem[] }`. */

/**
 * Read & parse persisted cart state. Returns a defensive copy with a
 * guaranteed `items` array of well-formed entries.
 * @returns {{items: Array}}
 */
export function readCartState(strict = false) {
  try {
    const state = readCommerce();
    if (strict && state.items.some(item => !isValidItem(item))) throw new Error('Invalid cart item');
    return { ...state, items: state.items.filter(isValidItem).map(normalizeItem) };
  } catch (error) {
    if (strict) throw error;
    return { items: [] };
  }
}

/**
 * Persist cart state and notify listeners.
 * @param {{items: Array}} state
 */
function writeState(state) {
  writeCommerce(state);
  window.dispatchEvent(new CustomEvent(CART_CHANGE));
}

/** Structural validation for a persisted cart item. */
function isValidItem(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.productId === 'string' &&
    typeof item.shopId === 'string' &&
    Array.isArray(item.variantSelections)
  );
}

/** Coerce a raw item into a well-formed one. */
function normalizeItem(item) {
  const quantity = Math.trunc(Number(item.quantity));
  return {
    ...item,
    id: typeof item.id === 'string' && item.id
      ? item.id
      : lineId(item.productId, item.variantSelections),
    productId: item.productId,
    variantSelections: item.variantSelections.map((s) => String(s)),
    quantity: Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 1,
    shopId: item.shopId,
    addedAt: Number.isFinite(item.addedAt) ? item.addedAt : null,
  };
}

/** Build a deterministic line id from product + variant selections. */
function lineId(productId, variantSelections) {
  return JSON.stringify([productId, ...variantSelections]);
}

/**
 * Get a defensive copy of all cart items.
 * @returns {Object[]}
 */
export function getCart() {
  return readCartState().items;
}

/**
 * Add a product to the cart, merging with an existing matching line.
 *
 * @param {string} productId         - Catalogue product id.
 * @param {string[]} variantSelections - Selected option names (one per variant).
 * @param {number} [quantity=1]      - Units to add.
 * @param {string} shopId            - Shop id the product belongs to.
 * @returns {Object[]} The updated cart.
 */
export function addToCart(productId, variantSelections, quantity = 1, shopId) {
  if (typeof productId !== 'string' || !productId) return getCart();
  if (typeof shopId !== 'string' || !shopId) return getCart();

  const selections = Array.isArray(variantSelections)
    ? variantSelections.map((s) => String(s))
    : [];
  const qty = Math.trunc(Number(quantity));
  if (!Number.isSafeInteger(qty) || qty < 1) return getCart();
  const id = lineId(productId, selections);

  const state = readCartState(true);
  const existing = state.items.find(it => lineId(it.productId, it.variantSelections) === id);
  if (existing) {
    if (existing.quantity >= MAX_CART_QUANTITY) return state.items;
    existing.quantity = Math.min(existing.quantity + qty, MAX_CART_QUANTITY);
  } else {
    state.items.push({
      id,
      productId,
      variantSelections: selections,
      quantity: Math.min(qty, MAX_CART_QUANTITY),
      shopId,
      addedAt: Date.now(),
    });
  }
  writeState(state);
  return state.items;
}

/**
 * Remove a cart line by its id (or by product id when no line id is known).
 * @param {string} id - Line id or product id.
 * @returns {Object[]} The updated cart.
 */
export function removeFromCart(id) {
  if (typeof id !== 'string' || !id) return getCart();
  const state = readCartState(true);
  const byLine = state.items.some(it => it.id === id);
  state.items = state.items.filter(it => (byLine ? it.id : it.productId) !== id);
  writeState(state);
  return state.items;
}

/**
 * Set an absolute quantity for a cart line (removes when <= 0).
 * @param {string} id        - Line id.
 * @param {number} quantity  - New quantity (<= 0 removes the line).
 * @returns {Object[]} The updated cart.
 */
export function updateQuantity(id, quantity) {
  if (typeof id !== 'string' || !id) return getCart();
  const qty = Math.trunc(Number(quantity));
  if (!Number.isFinite(qty)) return getCart();
  const state = readCartState(true);
  if (qty <= 0) {
    state.items = state.items.filter((it) => it.id !== id);
  } else {
    const item = state.items.find((it) => it.id === id);
    if (item) item.quantity = Math.min(qty, Math.max(MAX_CART_QUANTITY, item.quantity));
  }
  writeState(state);
  return state.items;
}

/**
 * Empty the cart entirely.
 * @returns {Object[]} Empty array.
 */
export function clearCart() {
  writeState({ ...readCartState(true), items: [] });
  return [];
}

/**
 * Total number of units in the cart (sum of quantities, not line count).
 * @returns {number}
 */
export function getCartCount() {
  return readCartState().items.reduce((sum, it) => sum + it.quantity, 0);
}

/**
 * Compute the cart total in IDR using a caller-supplied price resolver.
 *
 * The resolver maps a cart item to its unit price (already including any
 * variant add-ons), keeping this module decoupled from the catalogue shape.
 *
 * @param {(item: Object) => number} priceFor - Returns unit price (IDR int).
 * @returns {number} Total in whole rupiah.
 */
export function getCartTotal(priceFor) {
  const items = readCartState().items;
  const resolve = typeof priceFor === 'function' ? priceFor : () => 0;
  return items.reduce((sum, it) => {
    const unit = Number(resolve(it)) || 0;
    return sum + unit * it.quantity;
  }, 0);
}

/**
 * Group cart items by shop id.
 * @returns {Object<string, Object[]>} Map of shopId → items.
 */
export function getCartByShop(items = getCart()) {
  return items.reduce((groups, it) => {
    (groups[it.shopId] = groups[it.shopId] || []).push(it);
    return groups;
  }, Object.create(null));
}

export default {
  getCart,
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  getCartCount,
  getCartTotal,
  getCartByShop,
};
