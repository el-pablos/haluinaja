import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import * as cart from '../src/store/cart.js';
import * as orders from '../src/store/orders.js';
import * as wallet from '../src/store/wallet.js';
import { loadCatalogue } from '../src/store/catalogue.js';
import { readFile } from 'node:fs/promises';

const catalogue = await readFile(new URL('../public/data/catalogue.json', import.meta.url), 'utf8');
globalThis.fetch = async () => new Response(catalogue);
await loadCatalogue();
const drone = (variant, quantity = 1) => cart.addToCart('freefly-alta-8', [variant], quantity, 'gudang-angan');
const pay = orders.payCheckout;

const keys = ['haluinaja:v1', 'haluinaja:wallet:v1', 'haluinaja:orders:v1'];
const saved = new Map();
let failKey;
globalThis.localStorage = {
  getItem: key => saved.get(key) ?? null,
  setItem(key, data) {
    if (key === failKey) throw new Error('storage write failed');
    saved.set(key, data);
  },
  removeItem: key => saved.delete(key),
};
globalThis.window = new EventTarget();
globalThis.CustomEvent = class extends Event {
  constructor(type, { detail } = {}) { super(type); this.detail = detail; }
};
beforeEach(() => { saved.clear(); failKey = null; });

test('legacy payment already debited displays packed without a second debit', () => {
  const now = Date.now();
  saved.set(keys[2], JSON.stringify({ orders: [
    { id: 'paid', items: [], status: 'unpaid', paid: true, createdAt: now, updatedAt: now },
    { id: 'unpaid', items: [], status: 'unpaid', paid: false, createdAt: now, updatedAt: now },
  ] }));
  assert.deepEqual(orders.getOrdersByStatus('packed').map(order => order.id), ['paid']);
  assert.deepEqual(orders.getOrdersByStatus('unpaid').map(order => order.id), ['unpaid']);
  assert.equal(wallet.getTransactions().length, 0);
});

test('paid order starts packed and simulates shipping at 20s and arrival at 60s', () => {
  const original = Date.now;
  let now = 1_000_000;
  Date.now = () => now;
  try {
    const { id } = orders.createOrder({ items: [], total: 50, paid: true });
    assert.equal(orders.getOrder(id).status, 'packed');
    now += 19_999;
    assert.equal(orders.getOrder(id).status, 'packed');
    now += 1;
    assert.equal(orders.getOrder(id).status, 'shipped');
    now += 40_000;
    assert.equal(orders.getOrder(id).status, 'arrived');
  } finally { Date.now = original; }
});

test('quantity rejects invalid values without deleting and bounds additions', () => {
  const [{ id }] = cart.addToCart('drone', ['Drone Saja'], 1, 'shop');
  cart.updateQuantity(id, NaN);
  assert.equal(cart.getCartCount(), 1);
  cart.updateQuantity(id, Number.MAX_SAFE_INTEGER);
  const atLimit = cart.getCartCount();
  assert.ok(atLimit >= 2 && atLimit < Number.MAX_SAFE_INTEGER);
  cart.addToCart('drone', ['Drone Saja'], 1, 'shop');
  assert.equal(cart.getCartCount(), atLimit);
});

test('wallet does not report a debit or a top-up on write failure', () => {
  wallet.topUp(100);
  failKey = keys[1];
  assert.equal(wallet.spend(20), false);
  assert.equal(wallet.topUp(50), 100);
  assert.equal(wallet.getBalance(), 100);
  assert.deepEqual(wallet.getTransactions().map(tx => tx.type), ['topup']);
});

test('insufficient payment changes none of the stored records', () => {
  const items = drone('Drone Saja', 2);
  wallet.topUp(300_000_000);
  const before = [...saved];
  assert.equal(pay(items, { total: 648_000_000 })?.status, 'insufficient');
  assert.deepEqual([...saved], before);
});

test('a replaced quoted cart line cannot be charged', () => {
  let now = 1_000_000;
  const original = Date.now;
  Date.now = () => now;
  try {
    const quote = drone('Drone Saja');
    cart.removeFromCart(quote[0].id);
    now++;
    drone('Drone Saja');
    wallet.topUp(1_000_000_000);
    assert.equal(pay(quote, { total: 324_000_000 }).status, 'changed');
    assert.equal(wallet.getBalance(), 1_000_000_000);
    assert.equal(cart.getCartCount(), 1);
  } finally { Date.now = original; }
});

test('buy-now leaves an existing cart line of the purchased variant untouched', () => {
  const cartItems = drone('Plus Gimbal MoVI', 2);
  const selected = { ...cartItems[0], quantity: 1 };
  wallet.topUp(1_000_000_000);
  assert.equal(pay([selected], { total: 413_900_000, fromCart: false }).status, 'paid');
  assert.deepEqual(cart.getCart(), cartItems);
  assert.equal(wallet.getBalance(), 586_100_000);
  assert.equal(orders.getOrders()[0].items[0].quantity, 1);
  wallet.topUp(100_000_000);
  assert.equal(wallet.getBalance(), 686_100_000);
  assert.equal(orders.getOrderCount(), 1);
  assert.equal(cart.getCartCount(), 2);
});

test('payment debits one shared total, snapshots prices, and removes only purchased units', () => {
  drone('Drone Saja');
  const items = drone('Plus Baterai Cadangan').slice(1);
  drone('Plus Baterai Cadangan'); // unit added after quote
  const selected = cart.addToCart('new-shepard-capsule', ['Jendela Kanan'], 1, 'halu-official').at(-1);
  items.push(selected);
  wallet.topUp(24_000_000_000);
  const total = 23_539_600_000;
  const result = pay(items, { total, id: 'same-checkout' });
  assert.equal(result?.status, 'paid');
  assert.equal(wallet.getBalance(), 460_400_000);
  assert.deepEqual(wallet.getTransactions().filter(tx => tx.type === 'spend').map(tx => tx.amount), [total]);
  assert.deepEqual(orders.getOrdersByStatus('packed').map(o => o.items[0].priceIdr).sort((a, b) => a - b), [363_600_000, 23_176_000_000]);
  assert.deepEqual(cart.getCart().map(line => [line.variantSelections[0], line.quantity]), [['Drone Saja', 1], ['Plus Baterai Cadangan', 1]]);
  assert.equal(pay(items, { total, id: 'same-checkout' })?.status, 'paid');
  assert.equal(wallet.getTransactions().filter(tx => tx.type === 'spend').length, 1);
  assert.equal(orders.getOrderCount(), 2);
});

test('a failed payment write leaves balance, orders, and cart unchanged', () => {
  const items = drone('Drone Saja');
  wallet.topUp(1_000_000_000);
  const before = [...saved];
  failKey = keys[0];
  assert.equal(pay(items, { total: 324_000_000 })?.status, 'storage');
  assert.deepEqual([...saved], before);
});
