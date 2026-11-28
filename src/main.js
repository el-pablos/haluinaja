/**
 * HaluinAja — App Entry Point
 * Parody e-commerce SPA for "halu" shopping
 */

import './styles/global.css';
import { initRouter, register } from './router.js';
import { loadCatalogue } from './store/catalogue.js';

// Pages — imported dynamically for code splitting
const pages = {
  home: () => import('./pages/Home.js'),
  cari: () => import('./pages/Search.js'),
  product: () => import('./pages/ProductDetail.js'),
  keranjang: () => import('./pages/Cart.js'),
  checkout: () => import('./pages/Checkout.js'),
  dompet: () => import('./pages/Wallet.js'),
  dompetIsi: () => import('./pages/WalletTopup.js'),
  favorit: () => import('./pages/Favorites.js'),
  pesanan: () => import('./pages/Orders.js'),
  notifikasi: () => import('./pages/Notifications.js'),
  pengaturan: () => import('./pages/Settings.js'),
  tampilan: () => import('./pages/Appearance.js'),
  tentang: () => import('./pages/About.js'),
  privasi: () => import('./pages/Privacy.js'),
  syarat: () => import('./pages/Terms.js'),
  kreditFoto: () => import('./pages/PhotoCredits.js'),
  saya: () => import('./pages/Profile.js'),
  sayaMasuk: () => import('./pages/Login.js'),
  sayaDaftar: () => import('./pages/Register.js'),
  mintaBarang: () => import('./pages/RequestProduct.js'),
  requestSaya: () => import('./pages/RequestProductMine.js'),
};

// Register routes
register('/', async (params) => {
  const mod = await pages.home();
  return mod.render();
});

register('/cari', async (params) => {
  const mod = await pages.cari();
  return mod.render();
});

register('/p/:id', async (params) => {
  const mod = await pages.product();
  return mod.render(params);
});

register('/keranjang', async (params) => {
  const mod = await pages.keranjang();
  return mod.render();
});

register('/checkout', async (params) => {
  const mod = await pages.checkout();
  return mod.render();
});

register('/dompet', async (params) => {
  const mod = await pages.dompet();
  return mod.render();
});

register('/dompet/isi', async (params) => {
  const mod = await pages.dompetIsi();
  return mod.render();
});

register('/favorit', async (params) => {
  const mod = await pages.favorit();
  return mod.render();
});

register('/pesanan', async (params) => {
  const mod = await pages.pesanan();
  return mod.render();
});

register('/notifikasi', async (params) => {
  const mod = await pages.notifikasi();
  return mod.render();
});

register('/pengaturan', async (params) => {
  const mod = await pages.pengaturan();
  return mod.render();
});

register('/tampilan', async (params) => {
  const mod = await pages.tampilan();
  return mod.render();
});

register('/tentang', async (params) => {
  const mod = await pages.tentang();
  return mod.render();
});

register('/privasi', async (params) => {
  const mod = await pages.privasi();
  return mod.render();
});

register('/syarat', async (params) => {
  const mod = await pages.syarat();
  return mod.render();
});

register('/kredit-foto', async (params) => {
  const mod = await pages.kreditFoto();
  return mod.render();
});

register('/saya', async (params) => {
  const mod = await pages.saya();
  return mod.render();
});

register('/saya/masuk', async (params) => {
  const mod = await pages.sayaMasuk();
  return mod.render();
});

register('/saya/daftar', async (params) => {
  const mod = await pages.sayaDaftar();
  return mod.render();
});

register('/minta-barang', async (params) => {
  const mod = await pages.mintaBarang();
  return mod.render();
});

register('/request-produk', async (params) => {
  const mod = await pages.mintaBarang();
  return mod.render();
});

register('/request-produk/saya', async (params) => {
  const mod = await pages.requestSaya();
  return mod.render();
});

// Initialize
async function init() {
  // Load catalogue data
  try {
    await loadCatalogue();
  } catch (err) {
    console.error('Failed to load catalogue:', err);
  }

  // Register service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  // Initialize router
  initRouter();

  // Dispatch hydrated event
  window.dispatchEvent(new CustomEvent('haluinaja:hydrated'));
}

init();
