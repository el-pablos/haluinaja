/**
 * HaluinAja — Home Page
 * Hero carousel + savings counter + product grid + recommendations
 */

import { createShell, createFooter, productCard, icon, icons, emptyState } from '../components/ui.js';
import { navigate } from '../router.js';
import { getProducts, getRecommendations, getCategories } from '../store/catalogue.js';
import { formatIDR } from '../utils/format.js';
import { getBalance, getTotalSaved } from '../store/wallet.js';
import { getCartCount } from '../store/cart.js';
import { getOrders } from '../store/orders.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const products = getProducts();
  const lots = getRecommendations();
  const categories = getCategories();

  // Hero Carousel — featured products (first 6 with lots)
  const featured = products.filter(p => {
    const lotsData = lots.find(l => l.id === p.id);
    return lotsData;
  }).slice(0, 6);

  const carousel = document.createElement('div');
  carousel.className = 'hero-carousel';

  const track = document.createElement('div');
  track.className = 'hero-carousel-track';

  featured.forEach(p => {
    const item = document.createElement('div');
    item.className = 'hero-carousel-item';
    item.addEventListener('click', () => navigate(`/p/${p.id}`));

    const img = document.createElement('img');
    img.src = p.photo.src;
    img.alt = p.photo.alt;
    img.loading = 'lazy';
    item.appendChild(img);
    track.appendChild(item);
  });

  carousel.appendChild(track);
  content.appendChild(carousel);

  // Savings Counter
  const saved = getTotalSaved();
  const orders = getOrders();
  const savings = document.createElement('div');
  savings.className = 'savings-counter';
  savings.innerHTML = `
    <div class="label">Semua pembeli sudah hemat</div>
    <div class="amount">${formatIDR(saved)}</div>
    <div class="label" style="font-size:var(--text-xs);opacity:0.8;margin-top:0.5rem">
      Menghitung…
    </div>
  `;
  content.appendChild(savings);

  // Product Grid — first 30 products
  const gridHeader = document.createElement('div');
  gridHeader.className = 'section-header';
  gridHeader.innerHTML = '<div class="section-title">Belanja halu</div>';
  content.appendChild(gridHeader);

  const grid = document.createElement('div');
  grid.className = 'product-grid';

  products.slice(0, 30).forEach(p => {
    grid.appendChild(productCard(p));
  });

  // Load more on scroll
  let loadedCount = 30;
  const loadMore = () => {
    if (loadedCount >= products.length) return;
    const next = products.slice(loadedCount, loadedCount + 30);
    next.forEach(p => grid.appendChild(productCard(p)));
    loadedCount += next.length;
  };

  // Intersection observer for infinite scroll
  const sentinel = document.createElement('div');
  sentinel.style.height = '1px';
  sentinel.style.margin = '0.5rem 0';

  content.appendChild(grid);
  content.appendChild(sentinel);

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      loadMore();
    }
  }, { rootMargin: '200px' });
  observer.observe(sentinel);

  // Recommendation Strip
  if (lots.length > 0) {
    const recHeader = document.createElement('div');
    recHeader.className = 'section-header';
    recHeader.innerHTML = '<div class="section-title">Rekomendasi</div>';
    content.appendChild(recHeader);

    const strip = document.createElement('div');
    strip.className = 'recommendation-strip';

    lots.slice(0, 20).forEach(p => {
      const item = document.createElement('div');
      item.className = 'recommendation-item';
      item.addEventListener('click', () => navigate(`/p/${p.id}`));

      const img = document.createElement('img');
      img.src = p.photo.src;
      img.alt = p.photo.alt;
      img.loading = 'lazy';
      item.appendChild(img);

      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = p.name;
      item.appendChild(name);

      strip.appendChild(item);
    });

    content.appendChild(strip);
  }

  // Disclaimer
  const disclaimer = document.createElement('div');
  disclaimer.style.padding = '1rem';
  disclaimer.style.fontSize = 'var(--text-xs)';
  disclaimer.style.color = 'var(--color-neutral-400)';
  disclaimer.style.textAlign = 'center';
  disclaimer.textContent = 'HaluinAja tidak berafiliasi dengan marketplace atau merek mana pun.';
  content.appendChild(disclaimer);

  // Footer
  content.appendChild(createFooter());

  const shell = createShell(content, 'home');

  const cleanup = () => {
    observer.disconnect();
  };

  return { element: shell, cleanup };
}
