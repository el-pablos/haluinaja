/**
 * HaluinAja — Settings store
 *
 * Persists user-level app settings. Appearance (theme + dark mode) is owned
 * by utils/theme.js (persisted to `haluinaja:appearance:v1`, the same key the
 * index.html anti-flash script reads) so there is exactly one source of truth.
 * The remaining feature toggles live under `haluinaja:settings:v1`.
 *
 * Settings shape (as returned by getSettings):
 * ```js
 * {
 *   installApp: boolean,   // install-app prompt dismissed/handled (default off)
 *   theme: string,         // active theme id            [delegated to theme.js]
 *   darkMode: boolean,     // dark mode on/off            [delegated to theme.js]
 *   soundEffects: boolean, // UI sound effects            (default on)
 *   courierCall: boolean,  // courier call-to-seller      (default on)
 * }
 * ```
 *
 * @module src/store/settings
 */

import {
  getTheme,
  setTheme,
  getDarkMode,
  setDarkMode,
  resetAppearance,
  THEMES as THEME_PALETTES,
  THEME_LIST,
} from '../utils/theme.js';

/** localStorage key for the non-appearance settings. */
const STORAGE_KEY = 'haluinaja:settings:v1';

/**
 * Display metadata for each theme, in display order, matching the
 * `[data-theme]` CSS values. Richer than the bare palette object in
 * utils/theme (adds Indonesian display name + description) for use in the
 * Appearance settings page.
 */
export const THEMES = [
  { id: 'taro', name: 'Taro Halu', desc: 'Ungu lembut seperti keladi taro. Warna bawaan HaluinAja.' },
  { id: 'tangerine', name: 'Jeruk Keprok', desc: 'Oranye terang segar seperti jeruk keprok pagi hari.' },
  { id: 'pandan', name: 'Pandan Srikaya', desc: 'Hijau pandan menenangkan dengan sentuhan srikaya.' },
  { id: 'butterfly-pea', name: 'Es Telang', desc: 'Biru telang bunga yang sejuk seperti es sirup.' },
  { id: 'dragonfruit', name: 'Buah Naga', desc: 'Magenta menyala manis seperti daging buah naga.' },
  { id: 'palm-sugar', name: 'Kopi Gula Aren', desc: 'Coklat hangat gula aren untuk siang yang ngantuk.' },
  { id: 'shaved-ice', name: 'Es Campur', desc: 'Merah campur ceria seperti mangkok es campur.' },
];

/** localStorage keys that constitute the full app dataset (for clearData). */
const APP_KEYS = [
  'haluinaja:v1',              // cart
  'haluinaja:wallet:v1',       // wallet
  'haluinaja:favorites:v1',    // favorites
  'haluinaja:orders:v1',       // orders
  'haluinaja:notifications',   // notifications
  'haluinaja:settings:v1',     // settings (this module)
  'haluinaja:appearance:v1',   // theme + dark mode
];

/** Default values for the keys persisted by this module. */
const DEFAULTS = {
  installApp: false,
  soundEffects: true,
  courierCall: true,
};

/** Recognised setting keys (used to validate writes). */
export const SETTING_KEYS = ['installApp', 'theme', 'darkMode', 'soundEffects', 'courierCall'];

/**
 * Read & parse the persisted non-appearance settings, merged with DEFAULTS.
 * @returns {Object}
 */
function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          installApp: toBool(parsed.installApp, DEFAULTS.installApp),
          soundEffects: toBool(parsed.soundEffects, DEFAULTS.soundEffects),
          courierCall: toBool(parsed.courierCall, DEFAULTS.courierCall),
        };
      }
    }
  } catch {
    /* fall through to defaults */
  }
  return { ...DEFAULTS };
}

/**
 * Persist the non-appearance settings and notify listeners.
 * @param {Object} stored
 */
function writeStored(stored) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    window.dispatchEvent(new CustomEvent('haluinaja:settings:change'));
  } catch {
    /* storage unavailable */
  }
}

/**
 * Coerce a value to boolean, preferring real booleans.
 * @param {*} value
 * @param {boolean} fallback
 * @returns {boolean}
 */
function toBool(value, fallback) {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1) return true;
  if (value === 'false' || value === 0) return false;
  return fallback;
}

/**
 * Get the full settings object: persisted feature toggles merged with the
 * current appearance state (theme + darkMode) from utils/theme.
 *
 * @returns {Object}
 */
export function getSettings() {
  const stored = readStored();
  return {
    ...stored,
    theme: getTheme(),
    darkMode: getDarkMode(),
  };
}

/**
 * Get a single setting value by key.
 * @param {string} key - One of SETTING_KEYS.
 * @returns {*} The setting value, or undefined for unknown keys.
 */
export function getSetting(key) {
  if (key === 'theme') return getTheme();
  if (key === 'darkMode') return getDarkMode();
  if (Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return readStored()[key];
  return undefined;
}

/**
 * Update a single setting.
 *
 * `theme` and `darkMode` are routed through utils/theme.js (which persists
 * to `haluinaja:appearance:v1` and applies to the DOM). All other keys are
 * persisted under `haluinaja:settings:v1`.
 *
 * @param {string} key   - One of SETTING_KEYS.
 * @param {*} value      - New value.
 * @returns {Object} The full updated settings object.
 */
export function updateSetting(key, value) {
  switch (key) {
    case 'theme':
      setTheme(value);
      break;
    case 'darkMode':
      setDarkMode(!!value);
      break;
    case 'installApp':
    case 'soundEffects':
    case 'courierCall': {
      const stored = readStored();
      stored[key] = !!value;
      writeStored(stored);
      break;
    }
    default:
      // Unknown setting key — ignore to avoid polluting storage.
      break;
  }
  return getSettings();
}

/**
 * Convenience alias for updateSetting (matches the prior module's naming).
 * @param {string} key
 * @param {*} value
 * @returns {Object}
 */
export function setSetting(key, value) {
  return updateSetting(key, value);
}

// Re-export appearance accessors so consumers can import them from settings.
export { getTheme, setTheme, getDarkMode, setDarkMode };

/**
 * Theme display name for an id (falls back to the id itself).
 * @param {string} id
 * @returns {string}
 */
export function getThemeName(id) {
  const found = THEMES.find(t => t.id === id);
  return found ? found.name : id;
}

/**
 * Apply the current appearance (theme + dark mode) to the document root.
 * Delegates to utils/theme.applyAppearance via the imported state.
 */
export function applyAppearance() {
  const root = document.documentElement;
  root.setAttribute('data-theme', getTheme());
  if (getDarkMode()) {
    root.setAttribute('data-mode', 'dark');
  } else {
    root.removeAttribute('data-mode');
  }
}

/**
 * Clear ALL HaluinAja local data: cart, wallet, favorites, orders,
 * notifications, settings, and appearance. Returns the list of keys removed.
 *
 * @returns {string[]} Removed localStorage keys.
 */
export function clearData() {
  const removed = [];
  for (const k of APP_KEYS) {
    try {
      if (localStorage.getItem(k) !== null) {
        localStorage.removeItem(k);
        removed.push(k);
      }
    } catch {
      /* storage unavailable — skip */
    }
  }
  // Reset appearance back to defaults (taro, light) on the DOM.
  try {
    resetAppearance();
  } catch {
    /* non-critical */
  }
  window.dispatchEvent(new CustomEvent('haluinaja:data:cleared'));
  return removed;
}

export default {
  THEMES,
  SETTING_KEYS,
  getSettings,
  getSetting,
  updateSetting,
  setSetting,
  getTheme,
  getDarkMode,
  getThemeName,
  applyAppearance,
  clearData,
};
