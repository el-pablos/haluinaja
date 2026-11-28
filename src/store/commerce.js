import { getProductById } from './catalogue.js';

export const CART_KEY = 'haluinaja:v1';

export function readCommerce() {
  const raw = localStorage.getItem(CART_KEY);
  if (raw === null) return { items: [] };
  const state = JSON.parse(raw);
  if (!Array.isArray(state?.items)) throw new Error('Invalid commerce storage');
  return state;
}

export function writeCommerce(state) {
  localStorage.setItem(CART_KEY, JSON.stringify(state));
}

// Preserve old keys before the first purchase. Afterwards the purchase snapshot is authoritative.
export function readCommercePart(part, legacyKey, state = readCommerce()) {
  if (Object.hasOwn(state, part)) return state[part];
  const raw = localStorage.getItem(legacyKey);
  return raw === null ? null : JSON.parse(raw);
}

export function writeCommercePart(part, legacyKey, value) {
  const state = readCommerce();
  if (Object.hasOwn(state, part)) writeCommerce({ ...state, [part]: value });
  else localStorage.setItem(legacyKey, JSON.stringify(value));
}

// Historical carts stored no selections. Keep their base price; don't guess a paid add-on.
export function unitPrice(product, selections = []) {
  if (!product) return null;
  const total = (product.variants || []).reduce((price, variant, index) =>
    price + (variant.options.find(option => option.name === selections?.[index])?.addIdr ?? 0), product.priceIdr);
  return Number.isSafeInteger(total) && total > 0 ? total : null;
}

export function priceFor(item) {
  return unitPrice(getProductById(item.productId), item.variantSelections);
}
