/**
 * HaluinAja — Catalogue store
 *
 * Loads `/data/catalogue.json`, caches it in memory, and exposes query
 * helpers. The catalogue is static JSON (no persistence) — this module is
 * pure data access.
 *
 * Catalogue shape:
 * ```js
 * {
 *   products: Array<Product>,
 *   studio: number,
 *   lots: { [productId]: { units, sold } },
 * }
 * ```
 *
 * @module src/store/catalogue
 */

/** In-memory cache of the parsed catalogue. */
let catalogue = null;

/**
 * Display names for the eight parody shops, keyed by shopId.
 * @type {Object<string, string>}
 */
const SHOP_NAMES = {
  'halu-official': 'Halu Official',
  'gudang-angan': 'Gudang Angan',
  'juragan-mimpi': 'Juragan Mimpi',
  'kebun-khayalan': 'Kebun Khayalan',
  'rumah-impian': 'Rumah Impian',
  'sabar-jaya': 'Sabar Jaya',
  'sultan-halu': 'Sultan Halu',
  'gadget-melayang': 'Gadget Melayang',
};

/**
 * Category id → Indonesian label, in display order.
 * @type {Object<string, string>}
 */
const CATEGORY_LABELS = {
  automotive: 'Otomotif',
  beauty: 'Kecantikan',
  electronics: 'Elektronik',
  fashion: 'Fashion',
  gadget: 'Gadget',
  hobby: 'Hobi',
  home: 'Rumah Tangga',
  luxury: 'Mewah',
  travel: 'Travel',
  watch: 'Jam Tangan',
};

/**
 * Return the cached catalogue (or an empty shell if not yet loaded).
 * @returns {{products: Array, lots: Object, studio: number}}
 */
function ensure() {
  if (!catalogue) return { products: [], lots: {}, studio: 0 };
  return catalogue;
}

/**
 * Fetch and cache the catalogue JSON.
 *
 * Safe to call multiple times — returns the cached parse on subsequent calls.
 *
 * @returns {Promise<{products: Array, lots: Object, studio: number}>}
 * @throws {Error} When the fetch fails or the response is not ok.
 */
export async function loadCatalogue() {
  if (catalogue) return catalogue;
  const res = await fetch('/data/catalogue.json');
  if (!res.ok) throw new Error(`Gagal memuat katalog (${res.status})`);
  catalogue = await res.json();
  return catalogue;
}

/**
 * Get all products (reference to cached array — do not mutate).
 * @returns {Array}
 */
export function getProducts() {
  return ensure().products;
}

/**
 * Get a single product by id.
 * @param {string} id
 * @returns {Object|null}
 */
export function getProductById(id) {
  if (typeof id !== 'string') return null;
  return ensure().products.find((p) => p.id === id) || null;
}

/**
 * Get products in a given category.
 * @param {string} category - Category id.
 * @returns {Array}
 */
export function getProductsByCategory(category) {
  if (typeof category !== 'string' || !category) return [];
  return ensure().products.filter((p) => p.category === category);
}

/**
 * Recommended products = products in the "lots" table, sorted by units sold
 * (descending). Falls back to the product's own `sold` when a lot entry is
 * missing.
 *
 * @param {number} [limit] - Optional cap on the number returned.
 * @returns {Array}
 */
export function getRecommendations(limit) {
  const { products, lots } = ensure();
  const lotMap = lots && typeof lots === 'object' ? lots : {};
  const recommended = products
    .filter((p) => Object.prototype.hasOwnProperty.call(lotMap, p.id))
    .map((p) => ({
      product: p,
      sold: (lotMap[p.id] && Number(lotMap[p.id].sold)) || p.sold || 0,
    }))
    .sort((a, b) => b.sold - a.sold)
    .map((entry) => entry.product);
  return typeof limit === 'number' && limit > 0 ? recommended.slice(0, limit) : recommended;
}

/**
 * Search products by free-text query and optional category filter.
 *
 * Matching is case-insensitive against name, blurb, category, and shop name.
 *
 * @param {string} [query='']   - Free text.
 * @param {string} [category='']- Category id, or '' for all.
 * @returns {Array} Matching products.
 */
export function searchProducts(query = '', category = '') {
  let list = ensure().products;
  if (category) list = list.filter((p) => p.category === category);
  const q = (query || '').trim().toLowerCase();
  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.blurb || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        getShopName(p.shopId).toLowerCase().includes(q),
    );
  }
  return list;
}

/**
 * Get the category list as `[{ id, label }]` in display order.
 * @returns {Array<{id:string, label:string}>}
 */
export function getCategories() {
  return Object.entries(CATEGORY_LABELS).map(([id, label]) => ({ id, label }));
}

/** Human label for a category id. */
export function getCategoryLabel(id) {
  return CATEGORY_LABELS[id] || id;
}

/**
 * Get all shops as `[{ id, name }]` in a stable order.
 * @returns {Array<{id:string, name:string}>}
 */
export function getShops() {
  return Object.entries(SHOP_NAMES).map(([id, name]) => ({ id, name }));
}

/**
 * Get shop info (id + display name) for a shopId.
 * @param {string} shopId
 * @returns {{id:string, name:string}|null}
 */
export function getShopInfo(shopId) {
  if (typeof shopId !== 'string' || !SHOP_NAMES[shopId]) return null;
  return { id: shopId, name: SHOP_NAMES[shopId] };
}

/** Human shop name for a shopId slug (falls back to the slug). */
export function getShopName(shopId) {
  return SHOP_NAMES[shopId] || shopId;
}

/** All known shop ids. */
export function getShopIds() {
  return Object.keys(SHOP_NAMES);
}

/**
 * Distinct photo credits (author/license/licenseUrl), deduplicated and sorted
 * by author. Used by the Photo Credits page.
 * @returns {Array}
 */
export function getPhotoCredits() {
  const seen = new Set();
  const out = [];
  for (const p of ensure().products) {
    const ph = p.photo || {};
    const key = `${ph.author}|${ph.licenseUrl}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      author: ph.author || 'Anonim',
      license: ph.license || 'Tidak disebut',
      licenseUrl: ph.licenseUrl || ph.sourceUrl || '',
      sourceUrl: ph.sourceUrl || '',
      alt: ph.alt || p.name,
      productId: p.id,
      productName: p.name,
    });
  }
  return out.sort((a, b) => String(a.author).localeCompare(String(b.author)));
}

export default {
  loadCatalogue,
  getProducts,
  getProductById,
  getProductsByCategory,
  getRecommendations,
  searchProducts,
  getCategories,
  getCategoryLabel,
  getShops,
  getShopInfo,
  getShopName,
  getShopIds,
  getPhotoCredits,
};
