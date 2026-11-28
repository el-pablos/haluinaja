/**
 * HaluinAja — Theme management
 *
 * Manages the seven flavour themes and dark-mode toggle, persisting the
 * choice to localStorage under `haluinaja:appearance:v1` as `{ theme, mode }`.
 *
 * This is the single source of truth for appearance state. The inline
 * anti-flash script in index.html reads the same key/shape so the correct
 * theme is applied before first paint. Settings.js delegates its
 * `theme` / `darkMode` accessors here to avoid a second source of truth.
 *
 * The `THEMES` object holds the canonical hex colour values that mirror the
 * CSS custom properties defined in src/styles/global.css (`[data-theme="…"]`).
 *
 * @module src/utils/theme
 */

/** localStorage key shared with the index.html FOUC script. */
const STORAGE_KEY = 'haluinaja:appearance:v1';

/** Default theme id used when nothing is persisted or the value is invalid. */
export const DEFAULT_THEME = 'taro';

/**
 * Canonical theme colour palettes (light + dark variants).
 * Values are copied verbatim from src/styles/global.css so JS consumers
 * (manifest meta theme-color, canvas, share images, etc.) match the DOM.
 *
 * @typedef {Object} ThemePalette
 * @property {string} name       - Display name (Indonesian).
 * @property {string} halu       - Primary brand colour (`--color-halu`).
 * @property {string} haluDark   - Hover/darker primary (`--color-halu-dark`).
 * @property {string} haluDeep   - Deepest accent (`--color-halu-deep`).
 * @property {string} haluSoft   - Soft tint background (`--color-halu-soft`).
 * @property {string} haluLine   - Hairline/border tint (`--color-halu-line`).
 * @property {string} ring       - Focus ring colour (`--color-ring`).
 * @property {string} airmailStripe - Airmail stripe accent.
 * @property {ThemePaletteDark} dark - Dark-mode overrides.
 *
 * @typedef {Object} ThemePaletteDark
 * @property {string} halu
 * @property {string} haluDark
 * @property {string} haluDeep
 * @property {string} haluSoft
 * @property {string} haluLine
 * @property {string} ring
 */

/**
 * All seven theme palettes keyed by id.
 * @type {Record<string, ThemePalette>}
 */
export const THEMES = {
  taro: {
    name: 'Taro',
    halu: '#8a55d6',
    haluDark: '#6c3fb8',
    haluDeep: '#57309a',
    haluSoft: '#f5effd',
    haluLine: '#e3d5f8',
    ring: '#57309a',
    airmailStripe: '#ee8fbd',
    dark: { halu: '#8a55d6', haluDark: '#9f76e3', haluDeep: '#9473e1', haluSoft: '#1f1630', haluLine: '#463564', ring: '#9473e1' },
  },
  tangerine: {
    name: 'Tangerine',
    halu: '#ef6c00',
    haluDark: '#b84d00',
    haluDeep: '#9a3f00',
    haluSoft: '#fff3e8',
    haluLine: '#ffd9b8',
    ring: '#9a3f00',
    airmailStripe: '#f472b6',
    dark: { halu: '#ef6c00', haluDark: '#db6c26', haluDeep: '#cc6c3c', haluSoft: '#2e1305', haluLine: '#613115', ring: '#cc6c3c' },
  },
  pandan: {
    name: 'Pandan',
    halu: '#1f9465',
    haluDark: '#167350',
    haluDeep: '#0f5e40',
    haluSoft: '#ebf7f0',
    haluLine: '#c3e8d3',
    ring: '#0f5e40',
    airmailStripe: '#e9d38a',
    dark: { halu: '#1f9465', haluDark: '#2d9d6e', haluDeep: '#4d9473', haluSoft: '#002314', haluLine: '#054c31', ring: '#4d9473' },
  },
  'butterfly-pea': {
    name: 'Butterfly Pea',
    halu: '#1a7aa8',
    haluDark: '#14618a',
    haluDeep: '#0f4f72',
    haluSoft: '#eaf5fb',
    haluLine: '#c6e3f2',
    ring: '#0f4f72',
    airmailStripe: '#b9a4f0',
    dark: { halu: '#1a7aa8', haluDark: '#6991ac', haluDeep: '#628ba7', haluSoft: '#001f30', haluLine: '#004564', ring: '#628ba7' },
  },
  dragonfruit: {
    name: 'Dragonfruit',
    halu: '#a31693',
    haluDark: '#8a127c',
    haluDeep: '#3b2672',
    haluSoft: '#fcedf9',
    haluLine: '#f3c9ec',
    ring: '#3b2672',
    airmailStripe: '#9be0c9',
    dark: { halu: '#c648b4', haluDark: '#ca67ba', haluDeep: '#8a7acf', haluSoft: '#291225', haluLine: '#592e51', ring: '#8a7acf' },
  },
  'palm-sugar': {
    name: 'Palm Sugar',
    halu: '#b06a12',
    haluDark: '#8c520c',
    haluDeep: '#5a3a28',
    haluSoft: '#fbf3e6',
    haluLine: '#efdab8',
    ring: '#5a3a28',
    airmailStripe: '#e7c79a',
    dark: { halu: '#b06a12', haluDark: '#c37b2c', haluDeep: '#a37e6b', haluSoft: '#2b1600', haluLine: '#5c3505', ring: '#a37e6b' },
  },
  'shaved-ice': {
    name: 'Shaved Ice',
    halu: '#b52d4a',
    haluDark: '#9a243e',
    haluDeep: '#821e34',
    haluSoft: '#fdeef1',
    haluLine: '#f6cdd5',
    ring: '#821e34',
    airmailStripe: '#7fd1c1',
    dark: { halu: '#c35876', haluDark: '#cc6e7e', haluDeep: '#c76973', haluSoft: '#2f1115', haluLine: '#632c33', ring: '#c76973' },
  },
};

/** Ordered list of theme ids for pickers / swatches. */
export const THEME_LIST = Object.keys(THEMES);

/**
 * Safely read & parse the persisted appearance object.
 * @returns {{theme:string, mode:string|null}|null}
 */
function readAppearance() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        theme: typeof parsed.theme === 'string' ? parsed.theme : DEFAULT_THEME,
        mode: parsed.mode === 'dark' ? 'dark' : null,
      };
    }
  } catch {
    /* localStorage disabled or JSON corrupted — fall through to defaults */
  }
  return null;
}

/**
 * Persist the appearance object.
 * @param {{theme:string, mode:string|null}} appearance
 */
function writeAppearance(appearance) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance));
  } catch {
    /* storage unavailable — keep operating in-memory */
  }
}

/**
 * Validate a theme id, falling back to the default when unknown.
 * @param {string} theme
 * @returns {string} a known theme id.
 */
function normalizeTheme(theme) {
  return THEMES[theme] ? theme : DEFAULT_THEME;
}

/**
 * Get the persisted theme id (or the default if unset/invalid).
 * @returns {string} Theme id.
 */
export function getTheme() {
  const a = readAppearance();
  return normalizeTheme(a ? a.theme : DEFAULT_THEME);
}

/**
 * Get the persisted theme palette object.
 * @returns {ThemePalette}
 */
export function getThemePalette() {
  return THEMES[getTheme()];
}

/**
 * Whether dark mode is enabled.
 * @returns {boolean}
 */
export function getDarkMode() {
  const a = readAppearance();
  return !!(a && a.mode === 'dark');
}

/**
 * Get the effective colour for a given palette key, respecting dark mode.
 *
 * @param {string} key - One of: halu, haluDark, haluDeep, haluSoft, haluLine, ring.
 * @returns {string} Hex colour.
 */
export function getThemeColor(key = 'halu') {
  const palette = getThemePalette();
  if (getDarkMode() && palette.dark && palette.dark[key]) {
    return palette.dark[key];
  }
  return palette[key] || palette.halu;
}

/**
 * Apply the current appearance to the document root dataset.
 *
 * Sets `data-theme` and (when dark) `data-mode="dark"`, mirroring the CSS
 * selectors in global.css. Safe to call before DOM is ready (no-ops).
 */
export function applyAppearance() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!root || !root.dataset) return;
  const theme = getTheme();
  const dark = getDarkMode();
  root.dataset.theme = theme;
  if (dark) {
    root.dataset.mode = 'dark';
  } else {
    delete root.dataset.mode;
  }
  // Keep the <meta name="theme-color"> in sync for mobile chrome.
  try {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getThemeColor('haluDeep'));
  } catch {
    /* non-critical */
  }
}

/**
 * Set the active theme, persist it, and apply it to the DOM.
 *
 * @param {string} theme - Theme id (must exist in THEMES).
 * @returns {string} The resolved theme id actually applied.
 */
export function setTheme(theme) {
  const resolved = normalizeTheme(theme);
  const appearance = { theme: resolved, mode: getDarkMode() ? 'dark' : null };
  writeAppearance(appearance);
  applyAppearance();
  return resolved;
}

/**
 * Enable or disable dark mode, persist it, and apply to the DOM.
 *
 * @param {boolean} enabled
 * @returns {boolean} The new dark-mode state.
 */
export function setDarkMode(enabled) {
  const appearance = { theme: getTheme(), mode: enabled ? 'dark' : null };
  writeAppearance(appearance);
  applyAppearance();
  return !!enabled;
}

/**
 * Toggle dark mode and return the new state.
 * @returns {boolean} New dark-mode state (true = dark).
 */
export function toggleDarkMode() {
  return setDarkMode(!getDarkMode());
}

/**
 * Convenience: return both theme and dark mode in one call.
 * @returns {{theme:string, darkMode:boolean}}
 */
export function getAppearance() {
  return { theme: getTheme(), darkMode: getDarkMode() };
}

/**
 * Reset appearance to the defaults (taro, light) and persist it.
 * @returns {{theme:string, darkMode:boolean}}
 */
export function resetAppearance() {
  const appearance = { theme: DEFAULT_THEME, mode: null };
  writeAppearance(appearance);
  applyAppearance();
  return { theme: DEFAULT_THEME, darkMode: false };
}

export default {
  THEMES,
  THEME_LIST,
  DEFAULT_THEME,
  getTheme,
  getThemePalette,
  getThemeColor,
  getDarkMode,
  getAppearance,
  setTheme,
  setDarkMode,
  toggleDarkMode,
  applyAppearance,
  resetAppearance,
};
