/**
 * HaluinAja — Notifications store
 *
 * Persists in-app notifications to localStorage under `haluinaja:notifications`.
 * Seeds a set of default parody notifications on first run so the inbox is
 * never empty, then supports marking read and adding new ones as the user
 * interacts (orders placed, wallet topped up, etc.).
 *
 * Notification shape:
 * ```js
 * {
 *   id: string,
 *   category: string,   // e.g. 'Promo halu', 'Update pesanan', 'Dompet'
 *   title: string,
 *   body: string,
 *   timestamp: number,  // epoch ms
 *   read: boolean,
 *   link: string|null,  // optional in-app path
 * }
 * ```
 *
 * @module src/store/notifications
 */

/** localStorage key. */
const KEY = 'haluinaja:notifications';

/** Cap on retained notifications to avoid unbounded localStorage growth. */
const MAX_NOTIFICATIONS = 200;

/**
 * Default parody notifications seeded on first run.
 * Timestamps are relative to "now" so the inbox always looks fresh.
 */
const SEED = [
  {
    id: 'notif-promo-pesta',
    category: 'Promo halu',
    title: 'Pesta belanja halu dimulai!',
    body: 'Semua barang halu ikut ramai. Belanja sepuasnya, uang aslimu tetap utuh.',
    timestamp: Date.now() - 1000 * 60 * 12,
    read: false,
    link: null,
  },
  {
    id: 'notif-promo-voucher',
    category: 'Promo halu',
    title: 'Voucher Gratis Ongkir Halu',
    body: 'Klaim voucher gratis ongkir ke mana saja — termasuk ke luar angkasa. Karena ongkirnya juga halu.',
    timestamp: Date.now() - 1000 * 60 * 60 * 3,
    read: false,
    link: null,
  },
  {
    id: 'notif-update-pengemasan',
    category: 'Update pesanan',
    title: 'Pesananmu sedang dikemas',
    body: 'Penjual mengemas pesananmu sekitar 20 detik. Biasanya lebih cepat dari waktu baca notifikasi ini.',
    timestamp: Date.now() - 1000 * 60 * 60 * 26,
    read: true,
    link: null,
  },
];

/**
 * Read & parse the persisted notification array, seeding defaults on first run.
 * Returns a defensive copy (newest first is applied by callers as needed).
 * @returns {Object[]}
 */
function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(raw) && raw.length) {
      return raw.filter(isValidNotif).map(normalizeNotif);
    }
  } catch {
    /* fall through to seeding */
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(SEED));
  } catch {
    /* storage unavailable — operate on the in-memory seed */
  }
  return SEED.slice();
}

/**
 * Persist the notification array and notify listeners.
 * @param {Object[]} list
 */
function write(list) {
  try {
    // Trim to the most recent MAX_NOTIFICATIONS (newest first).
    list.sort((a, b) => b.timestamp - a.timestamp);
    if (list.length > MAX_NOTIFICATIONS) {
      list = list.slice(0, MAX_NOTIFICATIONS);
    }
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('haluinaja:notifications:change'));
  } catch {
    /* storage unavailable */
  }
}

/** Structural validation for a persisted notification. */
function isValidNotif(n) {
  return n && typeof n === 'object' && typeof n.id === 'string' && typeof n.title === 'string';
}

/** Coerce a raw notification into a well-formed object. */
function normalizeNotif(n) {
  return {
    id: n.id,
    category: typeof n.category === 'string' ? n.category : 'Sistem',
    title: n.title,
    body: typeof n.body === 'string' ? n.body : '',
    timestamp: Number.isFinite(Number(n.timestamp)) ? Number(n.timestamp) : Date.now(),
    read: !!n.read,
    link: typeof n.link === 'string' ? n.link : null,
  };
}

/** Generate a reasonably-unique notification id. */
function makeNotifId() {
  return `ntf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Get all notifications, newest first.
 * @returns {Object[]}
 */
export function getNotifications() {
  return read().slice().sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Notifications filtered by category, or all when category is falsy/'all'.
 * @param {string} [category] - Category label or 'all'.
 * @returns {Object[]}
 */
export function getNotificationsByCategory(category) {
  const list = getNotifications();
  if (!category || category === 'all') return list;
  return list.filter((n) => n.category === category);
}

/**
 * Notification categories present in the data, with 'all' first.
 * @returns {string[]}
 */
export function getNotificationCategories() {
  const set = new Set(read().map((n) => n.category));
  return ['all', ...Array.from(set)];
}

/**
 * Count of unread notifications.
 * @returns {number}
 */
export function getUnreadCount() {
  return read().filter((n) => !n.read).length;
}

/**
 * Mark a single notification as read.
 * @param {string} id
 * @returns {boolean} `true` if found and marked (or already read).
 */
export function markRead(id) {
  if (typeof id !== 'string' || !id) return false;
  const list = read();
  const n = list.find((x) => x.id === id);
  if (!n) return false;
  if (n.read) return true; // idempotent
  n.read = true;
  write(list);
  return true;
}

/**
 * Mark every notification as read.
 * @returns {number} Count newly marked read.
 */
export function markAllRead() {
  const list = read();
  let changed = 0;
  for (const n of list) {
    if (!n.read) {
      n.read = true;
      changed++;
    }
  }
  if (changed) write(list);
  return changed;
}

/**
 * Add a new notification (always starts unread).
 *
 * @param {Object} notif
 * @param {string} notif.category - Category label.
 * @param {string} notif.title
 * @param {string} [notif.body]
 * @param {string} [notif.link]
 * @returns {Object} The created notification.
 */
export function addNotification({ category = 'Sistem', title, body = '', link = null } = {}) {
  if (typeof title !== 'string' || !title.trim()) return null;
  const notif = {
    id: makeNotifId(),
    category: typeof category === 'string' ? category : 'Sistem',
    title: title.trim(),
    body: typeof body === 'string' ? body : '',
    timestamp: Date.now(),
    read: false,
    link: typeof link === 'string' ? link : null,
  };
  const list = read();
  list.push(notif);
  write(list);
  return notif;
}

/**
 * Remove a notification by id.
 * @param {string} id
 * @returns {boolean} `true` if removed.
 */
export function removeNotification(id) {
  if (typeof id !== 'string' || !id) return false;
  const list = read();
  const before = list.length;
  const next = list.filter((n) => n.id !== id);
  if (next.length === before) return false;
  write(next);
  return true;
}

export default {
  getNotifications,
  getNotificationsByCategory,
  getNotificationCategories,
  getUnreadCount,
  markRead,
  markAllRead,
  addNotification,
  removeNotification,
};
