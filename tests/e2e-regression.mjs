// Node >=22, Chromium 156; run against a Vite production build, not a deployed URL.
// HALU_E2E_CHROME=/abs/chrome HALU_E2E_DIST=/abs/dist HALU_E2E_ARTIFACTS=/abs/scratch node --test tests/e2e-regression.mjs
// Intentional loopback-only coverage: remote photo loading, physical touch and real transactions are out of scope.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const envPath = name => {
  const path = process.env[name];
  assert.ok(path && isAbsolute(path), `Set ${name} to an absolute path`);
  return resolve(path);
};
const CHROME = envPath('HALU_E2E_CHROME');
const DIST = await realpath(envPath('HALU_E2E_DIST'));
const OUT = envPath('HALU_E2E_ARTIFACTS');
const REPO = await realpath(fileURLToPath(new URL('..', import.meta.url)));
const within = (base, path) => path === base || relative(base, path).split(sep)[0] !== '..';
assert.ok(!within(REPO, OUT) && !within(DIST, OUT), 'Write evidence outside the checkout and build');
assert.equal(typeof WebSocket, 'function', 'Node >=22 with native WebSocket required');

const CART = 'haluinaja:v1';
const WALLET = 'haluinaja:wallet:v1';
const ORDERS = 'haluinaja:orders:v1';
const PRODUCT = 'rtx-5090';
const VARIANT = 'GameRock OC';
const DEFAULT = 'GameRock';
const TOPUP = 1_000_000_000; // Enough for two accidental charges; do not mask a double submit.
const shopFixture = (p, variant, quantity) => ({
  id: `${p.id}__${variant}`, productId: p.id, shopId: p.shopId,
  variantSelections: [variant], quantity, addedAt: Date.now(),
});
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
let host, base, chrome, profile, ws, api, product, price, defaultPrice;

async function until(fn, message, ms = 5000) {
  const deadline = Date.now() + ms;
  do {
    const value = await fn();
    if (value) return value;
    await pause(35);
  } while (Date.now() < deadline);
  assert.fail(message);
}

before(async () => {
  await mkdir(OUT, { recursive: true });
  const actualOut = await realpath(OUT);
  assert.ok(!within(REPO, actualOut) && !within(DIST, actualOut), 'Evidence destination resolves inside checkout/build');
  const html = await readFile(join(DIST, 'index.html'));
  assert.match(String(html), /\/assets\/[^"']+\.js/, 'Expected Vite production output');
  const data = JSON.parse(await readFile(join(DIST, 'data/catalogue.json'), 'utf8'));
  product = data.products.find(p => p.id === PRODUCT);
  const editions = product.variants[0].options;
  price = product.priceIdr + editions.find(opt => opt.name === VARIANT).addIdr;
  defaultPrice = product.priceIdr + editions.find(opt => opt.name === DEFAULT).addIdr;
  assert.ok(price > defaultPrice && TOPUP > 2 * price, 'Need a surcharge and enough fake funds for two debits');

  // Local static files only; intentionally no external photo proxy or API endpoints.
  host = createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = extname(pathname) ? await realpath(resolve(DIST, `.${pathname}`)) : join(DIST, 'index.html');
      if (!within(DIST, file)) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
        .end(req.method === 'GET' ? await readFile(file) : undefined);
    } catch {
      if (!res.headersSent) res.writeHead(404);
      res.end();
    }
  }).listen(0, '127.0.0.1');
  await once(host, 'listening');
  base = `http://127.0.0.1:${host.address().port}`;
  profile = await mkdtemp(join(actualOut, 'profile-'));
  chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' });
  let launchError;
  chrome.once('error', err => { launchError = err; });
  const [port, endpoint] = await until(async () => {
    if (launchError) throw launchError;
    assert.equal(chrome.exitCode, null, 'Chromium exited during startup');
    const parts = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).trim().split('\n');
    return parts.length === 2 && parts;
  }, 'Chromium did not publish its local CDP endpoint', 10000);
  ws = new WebSocket(`ws://127.0.0.1:${port}${endpoint}`);
  await once(ws, 'open');
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', ({ data }) => {
    const reply = JSON.parse(data);
    pending.get(reply.id)?.(reply);
  });
  api = (method, params = {}, sessionId) => new Promise((done, fail) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); fail(new Error(`CDP timeout: ${method}`)); }, 10000);
    pending.set(key, ({ result, error }) => {
      clearTimeout(timer);
      pending.delete(key);
      if (error) fail(new Error(`${method}: ${error.message}`));
      else done(result);
    });
    ws.send(JSON.stringify({ id: key, method, params, sessionId }));
  });
  console.log(`${(await api('Browser.getVersion')).product} · local Vite build ${DIST}`);
});

after(async () => {
  ws?.close();
  if (chrome?.pid && chrome.exitCode === null && !chrome.signalCode) {
    const stopped = once(chrome, 'exit');
    chrome.kill();
    const kill = setTimeout(() => chrome.kill('SIGKILL'), 2500);
    try { await stopped; } finally { clearTimeout(kill); }
  }
  if (host) await new Promise(done => host.close(done));
  if (profile) await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

// Installed at document start by CDP (also on reload). No replacement app code or module imports.
function onDocumentStart({ origin, mode, cart, failOrders, keys }) {
  if (location.origin !== origin || self !== top) return;
  const record = window.__haluE2E = {
    readyState: document.readyState, token: crypto.randomUUID(), hydrated: 0,
    routes: [], errors: [], rejections: [], consoleErrors: [], refusedWrites: [], trustedClicks: [],
  };
  addEventListener('error', e => { if (e.message) record.errors.push(e.message); }, true);
  addEventListener('unhandledrejection', e => record.rejections.push(String(e.reason)));
  addEventListener('haluinaja:hydrated', () => record.hydrated++);
  addEventListener('haluinaja:routechange', e => record.routes.push(e.detail.path));
  addEventListener('click', e => {
    if (e.isTrusted) record.trustedClicks.push(e.target.closest('button,a')?.innerText.trim() || '');
  }, true);
  const consoleError = console.error;
  console.error = function (...args) {
    record.consoleErrors.push(args.map(String).join(' '));
    return consoleError.apply(this, args);
  };
  if (failOrders) {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      // Legacy order key or consolidated commerce write. Never intercept an ordinary cart write.
      if (this === localStorage && record.failNextOrderWrite &&
          (key === keys.orders || (key === keys.cart && JSON.parse(value)?.orderBook?.orders?.length))) {
        record.failNextOrderWrite = false;
        record.refusedWrites.push(key);
        throw new DOMException('E2E: rejected one order write', 'QuotaExceededError');
      }
      return set.call(this, key, value);
    };
  }
  if (!sessionStorage.getItem('halu-e2e-initialized')) {
    sessionStorage.setItem('halu-e2e-initialized', '1');
    localStorage.setItem('haluinaja:appearance:v1', JSON.stringify({ theme: 'taro', mode }));
    if (cart) localStorage.setItem(keys.cart, JSON.stringify({ items: cart }));
  }
}

const literal = JSON.stringify;
const first = (selector, text) => `[...document.querySelectorAll(${literal(selector)})].find(e => (e.innerText || e.textContent).trim() === ${literal(text)})`;
const button = text => first('main button', text);
const productCTA = text => first('#app button', text);
const cartLink = "document.querySelector('header a[href=\"/keranjang\"]')";
const format = amount => `Rp${amount.toLocaleString('id-ID')}`;
const total = label => `(${first('main :is(span,div,p,strong,dt)', label)}?.nextElementSibling || ${first('main :is(span,div,p,strong,dt)', label)}?.parentElement.nextElementSibling)?.innerText`;
const numeral = value => {
  assert.match(String(value), /^Rp\s*\d{1,3}(?:\.\d{3})*$|^Rp\s*\d+$/, `Expected a numeric rupiah total, received ${literal(value)}`);
  return Number(value.replace(/[^0-9]/g, ''));
};

async function scenario(label, opts, run) {
  const { width = 390, mode = null, cart, failOrders = false, probe = false } = opts;
  const context = (await api('Target.createBrowserContext')).browserContextId;
  try {
    const { targetId } = await api('Target.createTarget', { url: 'about:blank', browserContextId: context });
    const { sessionId } = await api('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => api(method, params, sessionId);
    const js = async expression => {
      const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    };
    const frame = () => js('new Promise(requestAnimationFrame).then(() => new Promise(requestAnimationFrame)).then(() => true)');
    const current = () => js('window.__haluE2E');
    const health = async () => {
      const h = await current();
      assert.equal(h?.readyState, 'loading', 'CDP error/event hooks missing before app startup');
      assert.equal(h.hydrated, 1, 'Expected one real haluinaja:hydrated event');
      assert.deepEqual([...h.errors, ...h.rejections, ...h.consoleErrors], [], 'Application runtime errors');
    };
    const route = path => until(() => js(`location.pathname === ${literal(path)} && window.__haluE2E?.routes.at(-1) === ${literal(path)} && !!document.querySelector('main')`), `${path}: actual route did not render`);
    const open = async path => {
      assert.ok(/^\/(?!\/)[\w/-]*$/.test(path), 'Local app path only');
      const result = await call('Page.navigate', { url: base + path });
      assert.ok(!result.errorText, result.errorText);
      await route(path);
      await health();
      await js('document.fonts.ready.then(() => true)');
      await frame();
    };
    const locate = (expr, scroll = false) => js(`(() => {
      const el = ${expr};
      if (!el) return null;
      if (${scroll}) el.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
      const r = el.getBoundingClientRect(), v = visualViewport;
      const y = (r.top + r.bottom) / 2, x = (r.left + r.right) / 2;
      const hits = [.12,.5,.88].map(p => {
        const at = document.elementFromPoint(r.left + p * r.width, y);
        return [!!at && el.contains(at), at?.outerHTML.slice(0, 110)];
      });
      const hidden = !el.checkVisibility({ checkVisibilityCSS: true }) || getComputedStyle(el).opacity === '0';
      return { text: el.innerText, x, y, left:r.left, right:r.right, top:r.top, bottom:r.bottom,
        w:r.width, h:r.height, vw:v.width, vh:v.height, vx:v.offsetLeft, vy:v.offsetTop,
        disabled: !!el.disabled, hidden, hits };
    })()`);
    const touchAt = async ({ x, y }) => {
      await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    const tap = async (expr, { disabled = false, taps = 1 } = {}) => {
      assert.ok(await locate(expr, true), `Missing real control: ${expr}`);
      await frame();
      const target = await locate(expr);
      assert.ok(target && !target.hidden && target.h > 0 && target.w > 0 && target.hits[1][0], `Control center blocked: ${literal(target)}`);
      assert.equal(target.disabled, disabled, `Unexpected disabled state: ${target.text}`);
      if (taps === 1) await touchAt(target);
      else {
        // Mouse double-click avoids Chromium coalescing a second tap into a zoom gesture.
        const { x, y } = target;
        for (let clickCount = 1; clickCount <= taps; clickCount++) {
          await call('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', x, y, clickCount });
          await call('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', x, y, clickCount });
        }
      }
      await frame();
    };
    const shot = async suffix => {
      const { data } = await call('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
      await writeFile(join(OUT, `${label}-${suffix}.png`), Buffer.from(data, 'base64'));
    };
    const state = () => js(`Object.fromEntries(${literal([CART, WALLET, ORDERS])}.map(k => [k, JSON.parse(localStorage.getItem(k))]))`);
    await call('Page.enable');
    await call('Network.enable');
    await call('Network.setCacheDisabled', { cacheDisabled: true });
    await call('Network.setBypassServiceWorker', { bypass: true });
    await call('Network.setBlockedURLs', { urlPatterns: [
      { urlPattern: `${base}/*`, block: false }, { urlPattern: 'http://*', block: true }, { urlPattern: 'https://*', block: true },
    ] });
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `(${onDocumentStart})(${literal({ origin: base, mode, cart, failOrders, keys: { cart: CART, orders: ORDERS } })})` });
    await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width < 500, screenWidth: width, screenHeight: 844 });
    await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await call('Page.bringToFront');
    await run({ call, js, open, route, frame, locate, tap, shot, state, current });
    if (!probe) await health();
  } finally {
    await api('Target.disposeBrowserContext', { browserContextId: context });
  }
}

test('runtime hooks: real hydration/route, thrown error and promise rejection', () => scenario('runtime', { probe: true }, async b => {
  await b.open('/p/rtx-5090');
  await b.js(`void setTimeout(() => { throw new Error('E2E hook probe: error'); }, 0);
    void Promise.reject(new Error('E2E hook probe: rejection'));`);
  await until(async () => {
    const { errors, rejections } = await b.current();
    return errors.some(m => m.includes('E2E hook probe: error')) && rejections.some(m => m.includes('E2E hook probe: rejection'));
  }, 'Runtime error/rejection observers did not both receive the synthetic probes');
}));

for (const width of [320, 390]) for (const mode of ['light', 'dark']) {
  const label = `pdp-${width}-${mode}`;
  test(`${label}: viewport alignment and both CTA hit targets at top, mid-scroll, bottom`, () => scenario(label, { width, mode }, async b => {
    await b.open(`/p/${PRODUCT}`);
    assert.equal(await b.js("document.documentElement.dataset.mode || 'light'"), mode);
    const evidence = [];
    for (const [phase, top] of [['top', 0], ['mid', 600], ['bottom', 1e6]]) {
      await b.js(`scrollTo({ left: 0, top: ${top}, behavior: 'instant' })`);
      await b.frame();
      const geom = await b.js(`({ innerWidth, doc:document.documentElement.clientWidth, scroll:document.documentElement.scrollWidth,
        body:document.body.scrollWidth, visual:visualViewport.width, scale:visualViewport.scale,
        visualX:visualViewport.offsetLeft, scrollX, y:scrollY, maxY:document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight,
        pageAnimation: getComputedStyle(document.querySelector('main > .page-enter') || document.body).animationName })`);
      const browser = await b.call('Page.getLayoutMetrics');
      const ctas = await Promise.all(['Masukkan keranjang', 'Beli sekarang'].map(s => b.locate(productCTA(s))));
      evidence.push({ phase, geom, layout: browser.cssLayoutViewport, visual: browser.cssVisualViewport, ctas });
      await b.shot(phase);
    }
    await writeFile(join(OUT, `${label}.json`), JSON.stringify(evidence, null, 2));
    const failures = [];
    for (const { phase, geom, layout, visual, ctas } of evidence) {
      const wrong = Object.entries({ innerWidth:geom.innerWidth, doc:geom.doc, scroll:geom.scroll, body:geom.body, visual:geom.visual, cdpLayout:layout.clientWidth, cdpVisual:visual.clientWidth }).filter(([, value]) => Math.abs(value - width) > 1);
      if (wrong.length) failures.push(`${phase}: viewport ${width}px; ${wrong.map(([key, val]) => `${key}=${val}`).join(', ')}`);
      if (geom.scale !== 1 || geom.visualX !== 0 || geom.scrollX !== 0) failures.push(`${phase}: zoom/sideways scroll ${literal(geom)}`);
      if (phase === 'top' ? geom.y !== 0 : phase === 'bottom' ? geom.y < 1 || Math.abs(geom.y - geom.maxY) > 2 : geom.y <= 0 || geom.y >= geom.maxY) failures.push(`${phase}: wrong vertical scroll ${literal(geom)}`);
      for (const [i, target] of ctas.entries()) {
        if (!target || target.left < -1 || target.right > width + 1 || target.top < -1 || target.bottom > target.vh + 1 || !target.w || !target.h || target.hidden || target.disabled || !target.hits.every(([hit]) => hit)) {
          failures.push(`${phase}: ${i === 0 ? 'Masukkan keranjang' : 'Beli sekarang'} clipped or blocked: ${literal(target)}`);
        }
      }
    }
    assert.deepEqual(failures.map(s => s.replace(/: \{.*$/, ' (see JSON evidence)')), [], `Layout and CTA measurements: ${label}.json`);
  }));
}

// Find real quantity/remove buttons by accessible names when available, otherwise the baseline SVG icon.
// Anchor rows to all three controls instead of inferring changes from unrelated currency text.
const controls = `(() => {
  const named = (button, kind) => {
    const label = [button.getAttribute('aria-label'),button.title,button.innerText].filter(Boolean).join(' ');
    const icons = { plus: 'M12 5v14', minus: 'M5 12h14', delete: 'M3 6h18' };
    const names = { plus: /tambah|^\\+$/i, minus: /kurang|^[−-]$/i, delete: /hapus|buang/i };
    return names[kind].test(label) || (button.querySelector('path[d="' + icons[kind] + '"]') &&
      (kind !== 'minus' || !button.querySelector('path[d="M12 5v14"]')));
  };
  const rows = [...document.querySelectorAll('main button')].filter(e => named(e,'delete')).map(del => {
    let row = del.parentElement;
    while (row && !row.querySelector('img')) row = row.parentElement;
    if (!row || !row.closest('main')) return null;
    const [plus,minus] = ['plus','minus'].map(kind => [...row.querySelectorAll('button')].find(e => named(e,kind)));
    const quantity = [...(plus?.parentElement?.querySelectorAll('output, input, span, div') || [])].find(e => /^\\d+$/.test(e.value || e.innerText?.trim()));
    return { row, plus, minus, delete: del, quantity: quantity?.value || quantity?.innerText?.trim(), text: row.innerText };
  });
  return rows.filter(r => r?.plus && r?.minus && r.row.checkVisibility({ checkVisibilityCSS: true }));
})()`;
const badge = `(() => {
  const e = ${cartLink}?.querySelector('.badge');
  return e && e.getClientRects().length && getComputedStyle(e).visibility === 'visible' ? e.innerText.trim() : null;
})()`;
const cartView = `({ rows: ${controls}.map(({quantity,text}) => ({quantity,text})),
  shop: ${total('Subtotal toko')}, grand: ${total('Total bayar')}, badge: ${badge},
  empty: document.querySelector('main')?.innerText.includes('Keranjang belanjamu kosong') })`;
const rowAmount = text => numeral(text.match(/Rp\s*[\d.]+/)?.[0]);
function assertCartView(view, variantQty, defaultQty) {
  assert.equal(view.rows.length, Number(variantQty > 0) + Number(defaultQty > 0), `Wrong visible row count: ${literal(view)}`);
  for (const [name, qty, unit] of [[VARIANT, variantQty, price], [DEFAULT, defaultQty, defaultPrice]]) {
    const row = view.rows.find(r => r.text.split('\n').some(line => line.trim() === name));
    if (!qty) { assert.equal(row, undefined, `Deleted variant ${name} still visible`); continue; }
    assert.ok(row?.text.includes(product.name), `${name}: real product row missing`);
    assert.equal(Number(row.quantity), qty, `${name}: DOM quantity stale`);
    assert.equal(rowAmount(row.text), unit * qty, `${name}: line total stale`);
  }
  const grand = variantQty * price + defaultQty * defaultPrice;
  if (grand) {
    assert.equal(numeral(view.shop), grand, 'Shop subtotal stale');
    assert.equal(numeral(view.grand), grand, 'Cart grand total stale');
    assert.equal(view.badge, String(variantQty + defaultQty), 'Visible cart badge stale');
  } else {
    assert.equal(view.badge, null, 'Cleared cart badge still visible');
    assert.equal(view.empty, true, 'Empty-cart state not visible');
  }
}

for (const [action, ending, keepOther] of [['plus', 3, 1], ['minus', 1, 1], ['delete', 0, 1], ['delete-last', 0, 0]]) {
  test(`cart ${action}: same-document rows, totals and badge update on native touch`, () => scenario(`cart-${action}`, {
    cart: [shopFixture(product, VARIANT, 2), ...(keepOther ? [shopFixture(product, DEFAULT, 1)] : [])],
  }, async b => {
    await b.open('/keranjang');
    assertCartView(await b.js(cartView), 2, keepOther);
    const token = (await b.current()).token;
    const target = `${controls}.find(r => r.text.split('\\n').some(line => line.trim() === ${literal(VARIANT)}))?.[${literal(action === 'delete-last' ? 'delete' : action)}]`;
    await b.tap(target);
    assert.equal(await b.js('location.pathname'), '/keranjang');
    assert.equal((await b.current()).token, token, 'Reload cannot substitute for a cart update');
    const view = await b.js(cartView); // One snapshot after two animation frames; no eventual assertion or navigation.
    await b.shot('after');
    const stored = (await b.state())[CART].items;
    assert.deepEqual(stored.map(i => [i.variantSelections[0], i.quantity]), [...(ending ? [[VARIANT, ending]] : []), ...(keepOther ? [[DEFAULT, 1]] : [])], 'Trusted action did not update the expected persisted cart lines');
    assertCartView(view, ending, keepOther);
  }));
}

test('PDP variant: native selection and add preserve surcharge through cart reload', () => scenario('variant', { width: 800 }, async b => {
  await b.open(`/p/${PRODUCT}`);
  await b.tap(button(VARIANT));
  await b.tap(productCTA('Masukkan keranjang'));
  const token = (await b.current()).token;
  await b.open('/keranjang');
  assert.notEqual((await b.current()).token, token, 'Expected a real document reload');
  await b.shot('reloaded');
  const [line] = (await b.state())[CART]?.items || [];
  assert.deepEqual(line?.variantSelections, [VARIANT], `Selected paid variant was lost by the PDP-to-cart handoff; rendered totals: ${literal(await b.js(cartView))}`);
  assertCartView(await b.js(cartView), 1, 0);
}));

const payButton = button('Bayar pakai Saldo Halu');
const paymentTitle = first('main :is(span,div,p,strong,h2,h3,legend)', 'Metode pembayaran');
const saldoLabel = first('main :is(span,div,p,strong,label,button)', 'Saldo Halu');
const fakeCopy = `/uang asli|simulasi|saldo halu.*gratis/i.test(document.querySelector('main')?.innerText)`;
const cartSeed = () => [shopFixture(product, VARIANT, 1)];
// Checkout atomically persists a single commerce snapshot in newer builds.
const paymentState = state => ({
  wallet: state[CART]?.wallet ?? state[WALLET],
  orders: (state[CART]?.orderBook ?? state[ORDERS])?.orders ?? [],
});
async function enterCheckout(b) {
  await b.open('/keranjang');
  await b.tap(button('Checkout'));
  await b.route('/checkout');
  await b.locate(saldoLabel, true);
  await b.frame();
  const method = await b.locate(saldoLabel);
  assert.ok(await b.js(`Boolean(${paymentTitle})`) && method && !method.hidden && method.h > 0 && method.w > 0 && method.hits[1][0], `The checkout Saldo Halu choice must be visible under Metode pembayaran: ${literal(method)}`);
  assert.ok(await b.js(fakeCopy), 'Checkout must state that funds/payment are simulated');
  assert.equal(numeral(await b.js(total('Total bayar'))), price, 'Checkout total must include the selected variant surcharge');
  assert.equal(numeral(await b.js(total('Subtotal'))), price, 'Checkout subtotal must be numeric and include the surcharge');
  await b.shot('checkout');
}

async function fundForDoubleCharge(b) {
  await b.open('/dompet/isi');
  await b.tap(button('Rp1 miliar'));
  await b.tap(button(`Isi ${format(TOPUP)}`));
  await b.route('/dompet');
  assert.match(await b.js("document.querySelector('main').innerText"), /Rp1\.000\.000\.000/);
  const { wallet } = paymentState(await b.state());
  assert.equal(wallet?.balance, TOPUP);
  assert.deepEqual(wallet.transactions.map(t => [t.type, t.amount]), [['topup', TOPUP]]);
  await b.shot('topup');
  await b.tap(cartLink);
  await b.route('/keranjang');
  await b.tap(button('Checkout'));
  await b.route('/checkout');
}

function assertPaid(state, phase = 'payment') {
  const { wallet, orders } = paymentState(state);
  const { balance, transactions } = wallet || {};
  assert.deepEqual(transactions?.map(t => [t.type, t.amount]), [['topup', TOPUP], ['spend', price]], `${phase}: expected exactly one simulated debit`);
  assert.equal(balance, TOPUP - price, `${phase}: remaining balance`);
  assert.deepEqual(state[CART]?.items, [], `${phase}: cart was not cleared`);
  assert.equal(orders.length, 1, `${phase}: expected one persisted order`);
  const [order] = orders;
  assert.equal(order.total, price, `${phase}: persisted order total`);
  assert.deepEqual(order.items.map(i => [i.productId, i.variantSelections, i.quantity]), [[PRODUCT, [VARIANT], 1]], `${phase}: persisted order line`);
  assert.equal(order.paid, true, `${phase}: paid flag missing`);
  assert.ok(['paid', 'packed', 'shipped', 'arrived'].includes(order.status), `${phase}: charged order status is ${literal(order.status)}, not paid/fulfilling`);
  return order;
}

test('checkout: visible simulated method, insufficient native tap leaves cart/wallet/orders untouched', () => scenario('checkout-insufficient', { cart: cartSeed() }, async b => {
  await enterCheckout(b);
  const before = await b.state();
  assert.equal(before[WALLET]?.balance ?? 0, 0);
  assert.equal(before[ORDERS]?.orders?.length ?? 0, 0);
  await b.tap(button('Saldo Halu kurang'), { disabled: true });
  assert.equal(await b.js('location.pathname'), '/checkout');
  assert.deepEqual(await b.state(), before, 'Insufficient checkout mutated local payment/cart state');
}));

test('checkout: native inline top-up funds only the shortfall without paying', () => scenario('checkout-inline-topup', { cart: cartSeed() }, async b => {
  await enterCheckout(b);
  const before = await b.state();
  const expand = first('main summary', 'Isi Saldo Halu (gratis)');
  assert.ok(await b.locate(expand), 'Checkout offers no inline simulated top-up choice');
  await b.tap(expand);
  await b.tap(button(`Isi ${format(price)}`));
  const after = await b.state();
  const { wallet, orders } = paymentState(after);
  assert.equal(wallet?.balance, price, 'Inline top-up must fund the shortfall');
  assert.deepEqual(wallet.transactions.map(t => [t.type, t.amount]), [['topup', price]]);
  assert.deepEqual(orders, []);
  assert.deepEqual(after[CART]?.items, before[CART]?.items);
  assert.equal(await b.js('location.pathname'), '/checkout');
  assert.equal((await b.locate(payButton))?.disabled, false, 'Top-up must enable, not automatically submit, payment');
  await b.shot('funded');
}));

test('checkout: native fake top-up, touch payment, receipt and paid order persist', () => scenario('checkout-paid', { cart: cartSeed() }, async b => {
  await enterCheckout(b);
  await fundForDoubleCharge(b);
  await b.tap(payButton);
  const confirmation = `[...document.querySelectorAll('main :is(p,h1,h2,h3,[role=status],[role=alert])')].some(e =>
    e.checkVisibility({ checkVisibilityCSS: true }) && /pembayaran(?: simulasi)? berhasil|pesanan berhasil|struk|bukti pembayaran/i.test(e.innerText))`;
  await until(() => b.js(`window.__haluE2E.routes.at(-1) === '/pesanan' || ${confirmation}`), 'No receipt or orders route after payment');
  await b.shot('receipt');
  const paidState = await b.state();
  const receiptShown = await b.js(confirmation);
  await writeFile(join(OUT, 'checkout-paid-result.json'), JSON.stringify({ receiptShown, paidState }, null, 2));
  const order = assertPaid(paidState);
  assert.ok(receiptShown, 'No user-visible payment receipt; a status tab alone is not confirmation');
  await b.open('/pesanan');
  assert.equal(assertPaid(await b.state(), 'after document reload').id, order.id, 'A different order appeared after reload');
  if (!(await b.js(`document.querySelector('main').innerText.includes(${literal(product.name)})`))) await b.tap(button('Dikemas'));
  const ordersText = await b.js("document.querySelector('main').innerText");
  assert.ok(ordersText.includes(product.name) && ordersText.includes(format(price)), 'Reloaded orders page did not render the purchased line and numeric total');
  assert.equal(await b.js(badge), null, 'Cart badge remained visible after payment');
  await b.shot('reloaded-orders');
  await b.open('/keranjang');
  assertCartView(await b.js(cartView), 0, 0);
}));

test('checkout: rapid native double-click yields one debit and order with enough funds for two', () => scenario('checkout-double', { cart: cartSeed() }, async b => {
  await enterCheckout(b);
  await fundForDoubleCharge(b);
  await b.tap(payButton, { taps: 2 });
  assert.ok((await b.current()).trustedClicks.includes('Bayar pakai Saldo Halu'), 'Native double-click did not reach the payment button');
  const { wallet, orders } = paymentState(await b.state());
  assert.deepEqual(wallet?.transactions.map(t => [t.type, t.amount]), [['topup', TOPUP], ['spend', price]], 'Double-click must execute exactly one debit');
  assert.equal(orders.length, 1, 'Double-click must create exactly one order');
}));

test('checkout rollback: rejected order write leaves no debit, order or lost cart', () => scenario('checkout-rollback', { cart: cartSeed(), failOrders: true }, async b => {
  await enterCheckout(b);
  await fundForDoubleCharge(b);
  const before = await b.state();
  await b.js('window.__haluE2E.failNextOrderWrite = true');
  await b.tap(payButton);
  await b.shot('after-failure');
  const { refusedWrites } = await b.current();
  assert.ok(refusedWrites.length === 1 && [CART, ORDERS].includes(refusedWrites[0]), 'Did not exercise the real browser storage failure');
  const after = await b.state();
  assert.deepEqual({ path: await b.js('location.pathname'), items: after[CART]?.items, ...paymentState(after) },
    { path: '/checkout', items: before[CART].items, ...paymentState(before) }, 'Failed checkout must preserve cart, balance, ledger, orders and route');
}));
