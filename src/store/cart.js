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
 *   addedAt: number,            // epoch ms when first added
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
const KEY = 'haluinaja:v1';

/** Storage shape: `{ items: CartItem[] }`. */
const EMPTY = { items: [] };

/**
 * Read & parse persisted cart state. Returns a defensive copy with a
 * guaranteed `items` array of well-formed entries.
 * @returns {{items: Array}}
 */
function readState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        return { items: parsed.items.filter(isValidItem).map(normalizeItem) };
      }
    }
  } catch {
    /* localStorage disabled or JSON corrupted — fall through to empty */
  }
  return clone(EMPTY);
}

/**
 * Persist cart state and notify listeners.
 * @param {{items: Array}} state
 */
function writeState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('haluinaja:cart:change'));
  } catch {
    /* storage unavailable — operate in-memory only */
  }
}

/** Deep clone helper for the empty-state seed. */
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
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
    id: typeof item.id === 'string' && item.id
      ? item.id
      : lineId(item.productId, item.variantSelections),
    productId: item.productId,
    variantSelections: item.variantSelections.map((s) => String(s)),
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
    shopId: item.shopId,
    addedAt: Number.isFinite(item.addedAt) ? item.addedAt : Date.now(),
  };
}

/** Build a deterministic line id from product + variant selections. */
function lineId(productId, variantSelections) {
  const fp = Array.isArray(variantSelections) ? variantSelections.join('|') : '';
  return `${productId}__${fp}`;
}

/**
 * Get a defensive copy of all cart items.
 * @returns {Object[]}
 */
export function getCart() {
  return readState().items;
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
  const qty = Math.max(1, Math.trunc(Number(quantity)) || 1);
  const id = lineId(productId, selections);

  const state = readState();
  const existing = state.items.find((it) => it.id === id);
  if (existing) {
    existing.quantity += qty;
  } else {
    state.items.push({
      id,
      productId,
      variantSelections: selections,
      quantity: qty,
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
  const state = readState();
  state.items = state.items.filter((it) => it.id !== id && it.productId !== id);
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
  const state = readState();
  if (!Number.isFinite(qty) || qty <= 0) {
    state.items = state.items.filter((it) => it.id !== id);
  } else {
    const item = state.items.find((it) => it.id === id);
    if (item) item.quantity = qty;
  }
  writeState(state);
  return state.items;
}

/**
 * Empty the cart entirely.
 * @returns {Object[]} Empty array.
 */
export function clearCart() {
  writeState(clone(EMPTY));
  return [];
}

/**
 * Total number of units in the cart (sum of quantities, not line count).
 * @returns {number}
 */
export function getCartCount() {
  return readState().items.reduce((sum, it) => sum + it.quantity, 0);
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
  const items = readState().items;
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
export function getCartByShop() {
  const items = readState().items;
  return items.reduce((groups, it) => {
    (groups[it.shopId] = groups[it.shopId] || []).push(it);
    return groups;
  }, {});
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
