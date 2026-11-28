/**
 * HaluinAja — Home Page
 * 1:1 match: gradient hero carousel + category grid + flash sale + recommendation feed
 */

import { createShell, createFooter, productCard, icons, categoryIcons } from '../components/ui.js';
import { navigate } from '../router.js';
import { getProducts, getRecommendations } from '../store/catalogue.js';
import { formatIDR, formatCompact } from '../utils/format.js';
import { getTotalSaved } from '../store/wallet.js';

// Banner definitions — match original 3 banners
const BANNERS = [
  {
    title: 'Pesta belanja halu',
    sub: 'Isi Saldo Halu gratis, lalu belanja apa saja.',
    cta: 'Belanja sekarang',
    gradient: 'linear-gradient(120deg, var(--color-banner-1-from), var(--color-banner-1-to))',
    productId: 'hermes-birkin',
    href: '/p/hermes-birkin',
  },
  {
    title: 'Gratis Ongkir Halu',
    sub: 'Sampai dalam sekitar semenit. Paketnya kosong.',
    cta: 'Belanja sekarang',
    gradient: 'linear-gradient(120deg, var(--color-banner-2-from), var(--color-banner-2-to))',
    productId: 'rtx-5090',
    href: '/p/rtx-5090',
  },
  {
    title: 'Checkout sepuasnya',
    sub: 'Uang aslimu tetap utuh.',
    cta: 'Belanja sekarang',
    gradient: 'linear-gradient(120deg, var(--color-banner-3-from), var(--color-banner-3-to))',
    productId: 'rolex-daytona-le-mans',
    href: '/p/rolex-daytona-le-mans',
  },
];

// Category items — match original 14 items
const CATEGORIES = [
  'Gratis Ongkir Halu', 'Dompet Halu', 'Flash Sale', 'Koin Sabar',
  'Gadget', 'Elektronik', 'Barang mewah', 'Jam tangan',
  'Fashion', 'Perawatan diri', 'Rumah impian', 'Otomotif',
  'Hobi dan koleksi', 'Liburan',
];

// Category to catalogue category mapping
const CAT_TO_CAT = {
  'Gadget': 'gadget', 'Elektronik': 'electronics', 'Barang mewah': 'luxury',
  'Jam tangan': 'watch', 'Fashion': 'fashion', 'Perawatan diri': 'beauty',
  'Rumah impian': 'home', 'Otomotif': 'automotive',
  'Hobi dan koleksi': 'hobby', 'Liburan': 'travel',
};

export function render() {
  const content = document.createElement('div');

  const products = getProducts();
  const recs = getRecommendations();

  // === Hero Banner Carousel ===
  const carousel = document.createElement('div');
  carousel.className = 'hero-banner-carousel';

  BANNERS.forEach(banner => {
    const item = document.createElement('a');
    item.href = banner.href;
    item.className = 'hero-banner-item';
    item.addEventListener('click', (e) => { e.preventDefault(); navigate(banner.href); });

    // Gradient background
    const bg = document.createElement('span');
    bg.className = 'banner-bg';
    bg.style.background = banner.gradient;
    item.appendChild(bg);

    // Product image on right side
    const product = products.find(p => p.id === banner.productId);
    if (product) {
      const img = document.createElement('img');
      img.className = 'banner-img';
      img.src = product.photo.src;
      img.alt = product.photo.alt;
      img.loading = 'lazy';
      item.appendChild(img);
    }

    // Text overlay
    const textWrap = document.createElement('div');
    textWrap.style.position = 'relative';
    textWrap.style.zIndex = '1';
    textWrap.innerHTML = `
      <div class="banner-title">${banner.title}</div>
      <div class="banner-sub">${banner.sub}</div>
      <div class="banner-cta">${banner.cta}</div>
    `;
    item.appendChild(textWrap);

    carousel.appendChild(item);
  });

  content.appendChild(carousel);

  // Carousel dots
  const dots = document.createElement('div');
  dots.className = 'hero-banner-dots';
  BANNERS.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dots.appendChild(dot);
  });
  content.appendChild(dots);

  // Update dots on scroll
  carousel.addEventListener('scroll', () => {
    const idx = Math.round(carousel.scrollLeft / carousel.offsetWidth);
    dots.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  });

  // === Category Grid ===
  const catGrid = document.createElement('div');
  catGrid.className = 'cat-grid';

  CATEGORIES.forEach(catName => {
    const item = document.createElement('button');
    item.className = 'cat-item';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'cat-icon';
    iconWrap.innerHTML = categoryIcons[catName] || icons.package;
    item.appendChild(iconWrap);

    const label = document.createElement('span');
    label.textContent = catName;
    item.appendChild(label);

    // Navigate based on category
    const catId = CAT_TO_CAT[catName];
    if (catId) {
      item.addEventListener('click', () => navigate(`/cari?cat=${catId}`));
    } else if (catName === 'Dompet Halu') {
      item.addEventListener('click', () => navigate('/dompet'));
    } else if (catName === 'Flash Sale') {
      item.addEventListener('click', () => {
        const fs = document.getElementById('flash-sale');
        if (fs) fs.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      item.addEventListener('click', () => navigate('/cari'));
    }

    catGrid.appendChild(item);
  });

  content.appendChild(catGrid);

  // === Flash Sale ===
  const flashSale = document.createElement('section');
  flashSale.id = 'flash-sale';
  flashSale.className = 'flash-sale';

  const fsHeader = document.createElement('div');
  fsHeader.className = 'flash-sale-header';
  fsHeader.innerHTML = `
    <span class="flash-sale-title">${icons.zap} Flash Sale</span>
    <span class="flash-sale-timer">
      <span class="timer-box">00</span>:
      <span class="timer-box">42</span>:
      <span class="timer-box">49</span>
    </span>
    <span style="margin-left:auto;font-size:var(--text-xs);color:var(--color-halu-dark);font-weight:600">Semua produk</span>
  `;
  flashSale.appendChild(fsHeader);

  // Flash sale products — 10 items with discount
  const fsGrid = document.createElement('div');
  fsGrid.className = 'flash-sale-grid';

  const flashProducts = products.slice(100, 110);
  flashProducts.forEach((p, i) => {
    const discounts = [10, 8, 10, 20, 10, 21, 5, 9, 4, 13];
    const discount = discounts[i] || 10;
    const discountedPrice = Math.floor(p.priceIdr * (1 - discount / 100));

    const item = document.createElement('div');
    item.className = 'flash-sale-item';
    item.addEventListener('click', () => navigate(`/p/${p.id}`));

    const img = document.createElement('img');
    img.src = p.photo.src;
    img.alt = p.photo.alt;
    img.loading = 'lazy';
    item.appendChild(img);

    const info = document.createElement('div');
    info.innerHTML = `
      <div class="fs-discount">-${discount}%</div>
      <div class="fs-price">${formatIDR(discountedPrice)}</div>
      <div class="fs-orig">${formatIDR(p.priceIdr)}</div>
      <div class="fs-sold">Terjual ${p.sold}</div>
    `;
    item.appendChild(info);

    fsGrid.appendChild(item);
  });

  flashSale.appendChild(fsGrid);
  content.appendChild(flashSale);

  // === Savings Counter ===
  const saved = getTotalSaved();
  const savings = document.createElement('div');
  savings.className = 'savings-counter';
  savings.innerHTML = `
    <div class="label">Semua pembeli sudah hemat</div>
    <div class="amount">${formatIDR(saved)}</div>
    <div class="label" style="font-size:var(--text-xs);opacity:0.8;margin-top:0.5rem">Menghitung…</div>
  `;
  content.appendChild(savings);

  // === Recommendation Feed ===
  const recHeader = document.createElement('div');
  recHeader.className = 'section-header';
  recHeader.innerHTML = '<div class="section-title">Rekomendasi</div>';
  content.appendChild(recHeader);

  const grid = document.createElement('div');
  grid.className = 'product-grid';

  // Use recommendation products first, then fill with all products
  const feedProducts = recs.length > 0 ? recs : products;
  feedProducts.slice(0, 30).forEach(p => {
    grid.appendChild(productCard(p));
  });

  // Infinite scroll
  let loadedCount = 30;
  const allFeed = recs.length > 0
    ? [...recs, ...products.filter(p => !recs.find(r => r.id === p.id))]
    : products;

  const loadMore = () => {
    if (loadedCount >= allFeed.length) return;
    const next = allFeed.slice(loadedCount, loadedCount + 30);
    next.forEach(p => grid.appendChild(productCard(p)));
    loadedCount += next.length;
  };

  content.appendChild(grid);

  const sentinel = document.createElement('div');
  sentinel.style.height = '1px';
  content.appendChild(sentinel);

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) loadMore();
  }, { rootMargin: '200px' });
  observer.observe(sentinel);

  // === Disclaimer ===
  const disclaimer = document.createElement('div');
  disclaimer.style.padding = '1rem';
  disclaimer.style.fontSize = 'var(--text-xs)';
  disclaimer.style.color = 'var(--color-neutral-400)';
  disclaimer.style.textAlign = 'center';
  disclaimer.textContent = 'HaluinAja tidak berafiliasi dengan marketplace atau merek mana pun.';
  content.appendChild(disclaimer);

  // === Footer ===
  content.appendChild(createFooter());

  const shell = createShell(content, 'home');

  const cleanup = () => { observer.disconnect(); };

  return { element: shell, cleanup };
}
