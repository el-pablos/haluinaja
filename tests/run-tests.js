/**
 * HaluinAja — Unit Test Runner
 * Runs all test suites and reports results
 * Usage: node tests/run-tests.js (requires Node 18+)
 */

import { readFileSync } from 'node:fs';

// Polyfill localStorage for Node
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] !== undefined ? this.store[key] : null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
  key(i) {
    return Object.keys(this.store)[i] || null;
  }
  get length() {
    return Object.keys(this.store).length;
  }
}

globalThis.localStorage = new LocalStorageMock();
globalThis.sessionStorage = new LocalStorageMock();
globalThis.window = {
  location: { pathname: '/', hostname: 'localhost' },
  addEventListener: () => {},
  dispatchEvent: () => {},
  scrollTo: () => {},
  history: { pushState: () => {}, replaceState: () => {} },
  matchMedia: () => ({ matches: false }),
};
globalThis.document = {
  documentElement: { dataset: {}, style: {} },
  createElement: () => ({ style: {}, appendChild: () => {}, addEventListener: () => {}, setAttribute: () => {}, querySelector: () => null }),
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
};
globalThis.history = { pushState: () => {}, replaceState: () => {} };
globalThis.navigator = { serviceWorker: undefined };
globalThis.CustomEvent = class { constructor(name, opts) { this.name = name; Object.assign(this, (opts && opts.detail) || {}); } };
globalThis.fetch = async (url) => {
  // Mock catalogue fetch — read the actual file
  if (url && url.includes && url.includes('catalogue.json')) {
    const data = readFileSync(new URL('../public/data/catalogue.json', import.meta.url), 'utf8');
    return {
      ok: true,
      json: async () => JSON.parse(data),
      headers: { has: () => false, get: () => null },
    };
  }
  return { ok: true, json: async () => ({}), headers: { has: () => false, get: () => null } };
};

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, message) {
  if (condition) { passed++; }
  else { failed++; failures.push(message); console.error(`  ✗ FAIL: ${message}`); }
}

function assertEqual(actual, expected, message) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) { passed++; }
  else {
    failed++; failures.push(`${message} (expected: ${e}, got: ${a})`);
    console.error(`  ✗ FAIL: ${message}`);
    console.error(`    Expected: ${e}`);
    console.error(`    Got:      ${a}`);
  }
}

function test(name, fn) {
  process.stdout.write(`📋 ${name} ... `);
  const before = failed;
  try {
    fn();
    console.log(failed === before ? '✓' : '✗');
  } catch (err) {
    failed++;
    failures.push(`${name}: ${err.message}`);
    console.log(`✗ (${err.message})`);
  }
}

async function testAsync(name, fn) {
  process.stdout.write(`📋 ${name} ... `);
  const before = failed;
  try {
    await fn();
    console.log(failed === before ? '✓' : '✗');
  } catch (err) {
    failed++;
    failures.push(`${name}: ${err.message}`);
    console.log(`✗ (${err.message})`);
  }
}

// ===== LOAD MODULES =====
const format = await import('../src/utils/format.js');
const theme = await import('../src/utils/theme.js');
const cart = await import('../src/store/cart.js');
const wallet = await import('../src/store/wallet.js');
const favorites = await import('../src/store/favorites.js');
const orders = await import('../src/store/orders.js');
const notifications = await import('../src/store/notifications.js');
const settings = await import('../src/store/settings.js');
const catalogue = await import('../src/store/catalogue.js');
const router = await import('../src/router.js');

// ===== FORMAT TESTS =====
test('formatIDR — basic values', () => {
  assertEqual(format.formatIDR(0), 'Rp0', 'formatIDR(0)');
  assertEqual(format.formatIDR(1000), 'Rp1.000', 'formatIDR(1000)');
  assertEqual(format.formatIDR(1500000), 'Rp1.500.000', 'formatIDR(1500000)');
  assertEqual(format.formatIDR(1000000000), 'Rp1.000.000.000', 'formatIDR(1B)');
  assertEqual(format.formatIDR(10800000000000), 'Rp10.800.000.000.000', 'formatIDR(10.8T)');
});

test('formatIDR — edge cases', () => {
  assertEqual(format.formatIDR(540000), 'Rp540.000', '540k');
  assertEqual(format.formatIDR(22500000000), 'Rp22.500.000.000', '22.5B');
  assertEqual(format.formatIDR(100000), 'Rp100.000', '100k');
  assertEqual(format.formatIDR(999), 'Rp999', '999');
});

test('formatIDRPlain — no prefix', () => {
  assertEqual(format.formatIDRPlain(1000), '1.000', 'plain 1000');
  assertEqual(format.formatIDRPlain(0), '0', 'plain 0');
});

test('formatCompact — returns strings', () => {
  assert(typeof format.formatCompact(0) === 'string', 'formatCompact(0) is string');
  assert(typeof format.formatCompact(999) === 'string', 'formatCompact(999) is string');
  assert(typeof format.formatCompact(1000000) === 'string', 'formatCompact(1M) is string');
});

test('formatNumber — grouped digits', () => {
  assertEqual(format.formatNumber(1234567), '1.234.567', 'formatNumber(1234567)');
  assertEqual(format.formatNumber(0), '0', 'formatNumber(0)');
});

// ===== THEME TESTS =====
test('THEMES — 7 themes', () => {
  const t = theme.THEMES;
  assertEqual(Object.keys(t).length, 7, '7 themes');
  assert(t['taro'] !== undefined, 'has taro');
  assert(t['tangerine'] !== undefined, 'has tangerine');
  assert(t['pandan'] !== undefined, 'has pandan');
  assert(t['butterfly-pea'] !== undefined, 'has butterfly-pea');
  assert(t['dragonfruit'] !== undefined, 'has dragonfruit');
  assert(t['palm-sugar'] !== undefined, 'has palm-sugar');
  assert(t['shaved-ice'] !== undefined, 'has shaved-ice');
});

test('THEMES — correct colors', () => {
  const t = theme.THEMES;
  assertEqual(t['taro'].haluDeep, '#57309a', 'taro haluDeep');
  assertEqual(t['tangerine'].haluDeep, '#9a3f00', 'tangerine haluDeep');
  assertEqual(t['pandan'].haluDeep, '#0f5e40', 'pandan haluDeep');
  assertEqual(t['butterfly-pea'].haluDeep, '#0f4f72', 'butterfly-pea haluDeep');
  assertEqual(t['dragonfruit'].haluDeep, '#3b2672', 'dragonfruit haluDeep');
  assertEqual(t['palm-sugar'].haluDeep, '#5a3a28', 'palm-sugar haluDeep');
  assertEqual(t['shaved-ice'].haluDeep, '#821e34', 'shaved-ice haluDeep');
});

test('theme — set and get', () => {
  localStorage.clear();
  assertEqual(theme.getTheme(), 'taro', 'default theme is taro');
  theme.setTheme('pandan');
  assertEqual(theme.getTheme(), 'pandan', 'theme changed to pandan');
  theme.setTheme('shaved-ice');
  assertEqual(theme.getTheme(), 'shaved-ice', 'theme changed to shaved-ice');
});

test('theme — dark mode', () => {
  localStorage.clear();
  assertEqual(theme.getDarkMode(), false, 'dark mode off by default');
  theme.setDarkMode(true);
  assertEqual(theme.getDarkMode(), true, 'dark mode on');
  theme.setDarkMode(false);
  assertEqual(theme.getDarkMode(), false, 'dark mode off');
});

test('theme — getAppearance', () => {
  localStorage.clear();
  const a = theme.getAppearance();
  assertEqual(a.theme, 'taro', 'appearance theme');
  assertEqual(a.darkMode, false, 'appearance darkMode');
});

// ===== CART TESTS =====
test('cart — empty state', () => {
  cart.clearCart();
  assertEqual(cart.getCart().length, 0, 'empty cart');
  assertEqual(cart.getCartCount(), 0, 'count 0');
});

test('cart — add items', () => {
  cart.clearCart();
  cart.addToCart('prod-1', {}, 1, 'halu-official');
  assertEqual(cart.getCartCount(), 1, 'count 1');
  assertEqual(cart.getCart().length, 1, '1 item');
  assertEqual(cart.getCart()[0].productId, 'prod-1', 'correct product id');
  assertEqual(cart.getCart()[0].quantity, 1, 'quantity 1');
});

test('cart — add multiple quantities', () => {
  cart.clearCart();
  cart.addToCart('prod-a', {}, 3, 'halu-official');
  assertEqual(cart.getCart()[0].quantity, 3, 'quantity 3');
  assertEqual(cart.getCartCount(), 3, 'count 3');
});

test('cart — update quantity', () => {
  cart.clearCart();
  cart.addToCart('prod-x', {}, 1, 'halu-official');
  const c = cart.getCart();
  cart.updateQuantity(c[0].id, 10);
  assertEqual(cart.getCart()[0].quantity, 10, 'quantity updated to 10');
});

test('cart — remove item', () => {
  cart.clearCart();
  cart.addToCart('prod-r', {}, 1, 'halu-official');
  const c = cart.getCart();
  cart.removeFromCart(c[0].id);
  assertEqual(cart.getCartCount(), 0, 'empty after removal');
});

test('cart — group by shop', () => {
  cart.clearCart();
  cart.addToCart('p1', {}, 1, 'halu-official');
  cart.addToCart('p2', {}, 2, 'sabar-jaya');
  cart.addToCart('p3', {}, 1, 'halu-official');
  const byShop = cart.getCartByShop();
  assert(Object.keys(byShop).length === 2, '2 shop groups');
  assert(byShop['halu-official'].length === 2, 'halu-official: 2 items');
  assert(byShop['sabar-jaya'].length === 1, 'sabar-jaya: 1 item');
});

test('cart — clear', () => {
  cart.addToCart('p', {}, 1, 'halu-official');
  cart.clearCart();
  assertEqual(cart.getCart().length, 0, 'cart cleared');
});

// ===== WALLET TESTS =====
test('wallet — initial balance', () => {
  wallet.resetWallet();
  assertEqual(wallet.getBalance(), 0, 'initial balance 0');
});

test('wallet — top up', () => {
  wallet.resetWallet();
  wallet.topUp(100000);
  assertEqual(wallet.getBalance(), 100000, 'balance 100k');
  wallet.topUp(1000000);
  assertEqual(wallet.getBalance(), 1100000, 'balance 1.1M');
});

test('wallet — spend', () => {
  wallet.resetWallet();
  wallet.topUp(1000000);
  wallet.spend(500000);
  assertEqual(wallet.getBalance(), 500000, 'balance 500k after spend');
});

test('wallet — refund', () => {
  wallet.resetWallet();
  wallet.topUp(1000000);
  wallet.spend(300000);
  wallet.refund(300000);
  assertEqual(wallet.getBalance(), 1000000, 'balance restored');
});

test('wallet — transactions', () => {
  wallet.resetWallet();
  wallet.topUp(500000);
  wallet.spend(200000);
  const txns = wallet.getTransactions();
  assert(txns.length >= 2, 'at least 2 transactions');
});

test('wallet — topup alias', () => {
  wallet.resetWallet();
  wallet.topup(100000);
  assertEqual(wallet.getBalance(), 100000, 'topup alias works');
});

// ===== FAVORITES TESTS =====
test('favorites — toggle', () => {
  favorites.resetFavorites();
  assertEqual(favorites.isFavorite('p1'), false, 'not favorited');
  favorites.toggleFavorite('p1');
  assertEqual(favorites.isFavorite('p1'), true, 'favorited');
  favorites.toggleFavorite('p1');
  assertEqual(favorites.isFavorite('p1'), false, 'unfavorited');
});

test('favorites — list', () => {
  favorites.resetFavorites();
  favorites.toggleFavorite('a');
  favorites.toggleFavorite('b');
  favorites.toggleFavorite('c');
  assertEqual(favorites.getFavorites().length, 3, '3 favorites');
});

test('favorites — getFavoriteIds', () => {
  favorites.resetFavorites();
  favorites.toggleFavorite('x');
  favorites.toggleFavorite('y');
  const ids = favorites.getFavoriteIds();
  assert(ids.includes('x'), 'has x');
  assert(ids.includes('y'), 'has y');
});

// ===== ORDERS TESTS =====
test('orders — create', () => {
  orders.resetOrders();
  const order = orders.createOrder({
    shopId: 'halu-official',
    shopName: 'Halu Official',
    items: [{ productId: 'p', name: 'Test', priceIdr: 100000, quantity: 1 }],
    total: 100000,
    paid: true,
  });
  assert(order !== null && order !== undefined, 'order created');
  assert(typeof order.id === 'string' && order.id.length > 0, 'has id');
  assertEqual(orders.getOrders().length, 1, '1 order');
  assertEqual(order.status, 'packed', 'a paid order starts as Dikemas, never Belum dibayar');
  assertEqual(typeof order.paidAt, 'number', 'a paid order records when it was paid');
});

test('orders — paid order advances through fulfilment', () => {
  orders.resetOrders();
  const o = orders.createOrder({ items: [], total: 0, paid: true });
  assertEqual(orders.getOrder(o.id).status, 'packed', 'starts as packed');
  orders.advanceStatus(o.id);
  assertEqual(orders.getOrder(o.id).status, 'shipped', 'advanced to shipped');
  orders.advanceStatus(o.id);
  assertEqual(orders.getOrder(o.id).status, 'arrived', 'advanced to arrived');
  orders.advanceStatus(o.id);
  assertEqual(orders.getOrder(o.id).status, 'arrived', 'stays arrived once delivered');
});

test('orders — unpaid order never enters fulfilment', () => {
  orders.resetOrders();
  const o = orders.createOrder({ items: [], total: 0 });
  assertEqual(o.paid, false, 'created unpaid');
  assertEqual(orders.getOrder(o.id).status, 'unpaid', 'starts as unpaid');
  orders.advanceStatus(o.id);
  assertEqual(orders.getOrder(o.id).status, 'unpaid', 'cannot advance without payment');
});

test('orders — cancel', () => {
  orders.resetOrders();
  const o = orders.createOrder({ items: [], total: 0, paid: true });
  orders.cancelOrder(o.id);
  assertEqual(orders.getOrder(o.id).status, 'cancelled', 'cancelled');
  orders.advanceStatus(o.id);
  assertEqual(orders.getOrder(o.id).status, 'cancelled', 'a cancelled order stays cancelled');
});

test('orders — filter by status', () => {
  orders.resetOrders();
  const first = orders.createOrder({ items: [], total: 0, paid: true });
  orders.createOrder({ items: [], total: 0, paid: true });
  orders.createOrder({ items: [], total: 0 });
  assertEqual(orders.getOrdersByStatus('packed').length, 2, '2 packed');
  assertEqual(orders.getOrdersByStatus('unpaid').length, 1, '1 unpaid');
  assertEqual(orders.getOrdersByStatus('shipped').length, 0, '0 shipped');
  orders.advanceStatus(first.id);
  assertEqual(orders.getOrdersByStatus('packed').length, 1, '1 packed after one advanced');
  assertEqual(orders.getOrdersByStatus('shipped').length, 1, '1 shipped after advance');
});

// ===== NOTIFICATIONS TESTS =====
test('notifications — has defaults', () => {
  const n = notifications.getNotifications();
  assert(n.length > 0, 'has notifications');
});

test('notifications — add', () => {
  const before = notifications.getNotifications().length;
  const created = notifications.addNotification({ title: 'Test', body: 'Body', category: 'Promo halu' });
  const all = notifications.getNotifications();
  assertEqual(all.length, before + 1, 'adds exactly one notification');
  assertEqual(all.find(item => item.id === created?.id)?.body, 'Body', 'stores new notification');
});

test('notifications — mark read', () => {
  const created = notifications.addNotification({ title: 'Unread fixture' });
  assertEqual(notifications.getNotifications().find(item => item.id === created?.id)?.read, false, 'starts unread');
  notifications.markRead(created?.id);
  assertEqual(notifications.getNotifications().find(item => item.id === created?.id)?.read, true, 'persists read state');
});

// ===== SETTINGS TESTS =====
test('settings — defaults', () => {
  const s = settings.getSettings();
  assert(typeof s === 'object', 'settings is object');
  assertEqual(s.soundEffects, true, 'sound on by default');
  assertEqual(s.courierCall, true, 'courier call on by default');
});

test('settings — update', () => {
  settings.updateSetting('soundEffects', false);
  assertEqual(settings.getSetting('soundEffects'), false, 'sound off');
  settings.updateSetting('courierCall', false);
  assertEqual(settings.getSetting('courierCall'), false, 'courier off');
  // Restore
  settings.updateSetting('soundEffects', true);
  settings.updateSetting('courierCall', true);
});

test('settings — themes list', () => {
  assert(Array.isArray(settings.THEMES), 'THEMES is array');
  assert(settings.THEMES.length === 7, '7 themes in settings');
});

// ===== CATALOGUE TESTS =====
await testAsync('catalogue — load', async () => {
  await catalogue.loadCatalogue();
  const products = catalogue.getProducts();
  assert(products.length > 0, 'has products');
  assertEqual(products.length, 1500, 'exactly 1500 products');
});

await testAsync('catalogue — product structure', async () => {
  await catalogue.loadCatalogue();
  const p = catalogue.getProducts()[0];
  assert(p.id !== undefined, 'has id');
  assert(p.name !== undefined, 'has name');
  assert(p.shopId !== undefined, 'has shopId');
  assert(p.category !== undefined, 'has category');
  assert(p.priceIdr !== undefined, 'has priceIdr');
  assert(p.photo !== undefined, 'has photo');
  assert(p.photo.src !== undefined, 'photo has src');
});

await testAsync('catalogue — get by id', async () => {
  await catalogue.loadCatalogue();
  const first = catalogue.getProducts()[0];
  const found = catalogue.getProductById(first.id);
  assert(found !== null, 'found by id');
  assertEqual(found.id, first.id, 'correct product');
});

await testAsync('catalogue — categories', async () => {
  await catalogue.loadCatalogue();
  const cats = catalogue.getCategories();
  assertEqual(cats.length, 10, '10 categories');
  const ids = cats.map(c => c.id);
  assert(ids.includes('automotive'), 'has automotive');
  assert(ids.includes('fashion'), 'has fashion');
  assert(ids.includes('watch'), 'has watch');
  assert(ids.includes('luxury'), 'has luxury');
  assert(ids.includes('travel'), 'has travel');
});

await testAsync('catalogue — search', async () => {
  await catalogue.loadCatalogue();
  const r = catalogue.searchProducts('BMW', '');
  assert(r.length > 0, 'BMW search returns results');
  const none = catalogue.searchProducts('xyzqwerty123', '');
  assertEqual(none.length, 0, 'nonsense returns 0');
});

await testAsync('catalogue — shop ids', async () => {
  await catalogue.loadCatalogue();
  const shops = catalogue.getShopIds();
  assertEqual(shops.length, 8, '8 shops');
  assert(shops.includes('halu-official'), 'has halu-official');
  assert(shops.includes('sabar-jaya'), 'has sabar-jaya');
});

await testAsync('catalogue — shop name', async () => {
  await catalogue.loadCatalogue();
  const name = catalogue.getShopName('halu-official');
  assert(typeof name === 'string', 'shop name is string');
  assert(name.length > 0, 'shop name not empty');
});

await testAsync('catalogue — recommendations', async () => {
  await catalogue.loadCatalogue();
  const recs = catalogue.getRecommendations();
  assert(Array.isArray(recs), 'recommendations is array');
});

await testAsync('catalogue — photo credits', async () => {
  await catalogue.loadCatalogue();
  const credits = catalogue.getPhotoCredits();
  assert(Array.isArray(credits), 'photo credits is array');
  assert(credits.length > 0, 'has photo credits');
});

// ===== ROUTER TESTS =====
test('router — exports', () => {
  assert(typeof router.register === 'function', 'register');
  assert(typeof router.navigate === 'function', 'navigate');
  assert(typeof router.initRouter === 'function', 'initRouter');
  assert(typeof router.link === 'function', 'link');
  assert(typeof router.getCurrentPath === 'function', 'getCurrentPath');
});

// ===== SUMMARY =====
console.log('\n' + '='.repeat(60));
console.log('📊 HALUINAJA TEST SUMMARY');
console.log('='.repeat(60));
console.log(`  ✓ Passed:  ${passed}`);
console.log(`  ✗ Failed:  ${failed}`);
console.log(`  Total:     ${passed + failed}`);
const pct = passed + failed > 0 ? Math.round((passed / (passed + failed)) * 100) : 0;
console.log(`  Rate:      ${pct}%`);
console.log('='.repeat(60));

if (failures.length > 0) {
  console.log('\n❌ FAILED:');
  failures.forEach(f => console.log(`  - ${f}`));
}

process.exit(failed > 0 ? 1 : 0);
