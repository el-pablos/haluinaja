/**
 * HaluinAja — Favorites store
 *
 * Persists favourited products and lightweight user-defined "collections"
 * (groupings) to localStorage under `haluinaja:favorites:v1`.
 *
 * Storage shape:
 * ```js
 * {
 *   ids: string[],                      // favourited product ids, insertion-ordered
 *   collections: { [name]: string[] },  // collection name → product ids
 * }
 * ```
 *
 * @module src/store/favorites
 */

/** localStorage key. */
const KEY = 'haluinaja:favorites:v1';

/** Empty seed state. */
const EMPTY_STATE = { ids: [], collections: {} };

/**
 * Read & parse persisted favorites state.
 * @returns {{ids:string[], collections:Object}}
 */
function readState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const ids = Array.isArray(parsed?.ids)
        ? parsed.ids.filter((id) => typeof id === 'string')
        : Array.isArray(parsed) // tolerate legacy bare-array shape
          ? parsed.filter((id) => typeof id === 'string')
          : [];
      const collections = parsed?.collections && typeof parsed.collections === 'object'
        ? sanitizeCollections(parsed.collections)
        : {};
      return { ids, collections };
    }
  } catch {
    /* fall through to empty */
  }
  return clone(EMPTY_STATE);
}

/**
 * Persist favorites state and notify listeners.
 * @param {{ids:string[], collections:Object}} state
 */
function writeState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('haluinaja:favorites:change'));
  } catch {
    /* storage unavailable */
  }
}

/** Clone helper. */
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Coerce a raw collections map into a clean one. */
function sanitizeCollections(raw) {
  const out = {};
  for (const [name, arr] of Object.entries(raw)) {
    if (typeof name === 'string' && Array.isArray(arr)) {
      out[name] = arr.filter((id) => typeof id === 'string');
    }
  }
  return out;
}

/**
 * Get the list of favourited product ids (insertion order preserved).
 * @returns {string[]}
 */
export function getFavorites() {
  return readState().ids.slice();
}

/** Alias matching the prior module's naming. */
export const getFavoriteIds = getFavorites;

/**
 * Check whether a product is currently favourited.
 * @param {string} productId
 * @returns {boolean}
 */
export function isFavorite(productId) {
  if (typeof productId !== 'string') return false;
  return readState().ids.includes(productId);
}

/**
 * Toggle the favourite state of a product.
 * @param {string} productId
 * @returns {boolean} `true` if now favourited, `false` if removed.
 */
export function toggleFavorite(productId) {
  if (typeof productId !== 'string' || !productId) return false;
  const state = readState();
  const idx = state.ids.indexOf(productId);
  let nowFavorite;
  if (idx === -1) {
    state.ids.push(productId);
    nowFavorite = true;
  } else {
    state.ids.splice(idx, 1);
    // Remove from any collections to avoid dangling references.
    for (const arr of Object.values(state.collections)) {
      const ci = arr.indexOf(productId);
      if (ci !== -1) arr.splice(ci, 1);
    }
    nowFavorite = false;
  }
  writeState(state);
  return nowFavorite;
}

/**
 * Get the user's collections map (name → product ids).
 * @returns {Object<string, string[]>}
 */
export function getCollections() {
  const collections = readState().collections;
  const out = {};
  for (const [name, arr] of Object.entries(collections)) {
    out[name] = arr.slice();
  }
  return out;
}

/** Count of favourited products. */
export function getFavoritesCount() {
  return readState().ids.length;
}

/** Remove all favorites and collections. */
export function resetFavorites() {
  writeState(clone(EMPTY_STATE));
}

export default {
  getFavorites,
  getFavoriteIds,
  isFavorite,
  toggleFavorite,
  getCollections,
  getFavoritesCount,
  resetFavorites,
};
