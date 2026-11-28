/**
 * HaluinAja — Shared UI Components
 */

import { link, navigate } from '../router.js';
import { getCartCount } from '../store/cart.js';
import { getBalance } from '../store/wallet.js';
import { formatIDR, formatCompact } from '../utils/format.js';

/**
 * SVG icon set
 */
export const icons = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>',
  chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>',
  package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><path d="M15 18H9"/><circle cx="17" cy="18" r="2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
};

/**
 * Create SVG icon element
 */
export function icon(name, size = 20) {
  const span = document.createElement('span');
  span.style.display = 'inline-flex';
  span.style.alignItems = 'center';
  span.style.justifyContent = 'center';
  span.style.width = `${size}px`;
  span.style.height = `${size}px`;
  span.innerHTML = icons[name] || '';
  const svg = span.querySelector('svg');
  if (svg) {
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
  }
  return span;
}

/**
 * Create app shell layout (honesty banner + header + main + bottom nav)
 */
export function createShell(contentElement, activeNav = 'home') {
  const shell = document.createElement('div');
  shell.className = 'app-shell';

  // Skip link
  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#main';
  skip.textContent = 'Langsung ke konten';
  shell.appendChild(skip);

  // Honesty banner
  const banner = document.createElement('div');
  banner.className = 'honesty-banner';
  banner.textContent = 'Cuma buat halu. Barangnya gak dikirim, uangmu tetap utuh.';
  shell.appendChild(banner);

  // Header
  const header = document.createElement('header');
  header.className = 'app-header';

  const logo = link('/', '', 'logo');
  logo.innerHTML = '🐴 HaluinAja';

  const searchBar = document.createElement('div');
  searchBar.className = 'search-bar';
  searchBar.innerHTML = `${icons.search}<span style="color:var(--color-neutral-400)">Cari barang halu...</span>`;
  searchBar.addEventListener('click', () => navigate('/cari'));

  const walletBtn = document.createElement('button');
  walletBtn.className = 'icon-btn';
  walletBtn.appendChild(icon('wallet', 22));
  walletBtn.addEventListener('click', () => navigate('/dompet'));

  const favBtn = document.createElement('button');
  favBtn.className = 'icon-btn';
  favBtn.appendChild(icon('heart', 22));
  favBtn.addEventListener('click', () => navigate('/favorit'));

  const cartBtn = document.createElement('button');
  cartBtn.className = 'icon-btn';
  cartBtn.appendChild(icon('cart', 22));
  const cartBadge = document.createElement('span');
  cartBadge.className = 'badge';
  cartBadge.textContent = '0';
  const count = getCartCount();
  if (count > 0) {
    cartBadge.textContent = count > 99 ? '99+' : String(count);
  } else {
    cartBadge.style.display = 'none';
  }
  cartBtn.appendChild(cartBadge);
  cartBtn.addEventListener('click', () => navigate('/keranjang'));

  header.appendChild(logo);
  header.appendChild(searchBar);
  header.appendChild(walletBtn);
  header.appendChild(favBtn);
  header.appendChild(cartBtn);
  shell.appendChild(header);

  // Main content
  const main = document.createElement('main');
  main.id = 'main';
  main.className = 'app-main';
  main.appendChild(contentElement);
  shell.appendChild(main);

  // Bottom navigation
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';

  const navItems = [
    { id: 'home', label: 'Beranda', icon: 'home', path: '/' },
    { id: 'video', label: 'Live dan video', icon: 'video', path: '/cari' },
    { id: 'notif', label: 'Notifikasi', icon: 'bell', path: '/notifikasi' },
    { id: 'me', label: 'Saya', icon: 'user', path: '/saya' },
  ];

  navItems.forEach(item => {
    const navItem = document.createElement('button');
    navItem.className = 'bottom-nav-item' + (activeNav === item.id ? ' active' : '');
    navItem.appendChild(icon(item.icon, 24));
    const label = document.createElement('span');
    label.textContent = item.label;
    navItem.appendChild(label);
    navItem.addEventListener('click', () => navigate(item.path));
    nav.appendChild(navItem);
  });

  shell.appendChild(nav);

  // Add bottom padding for fixed nav
  const spacer = document.createElement('div');
  spacer.style.height = '4rem';
  shell.appendChild(spacer);

  return shell;
}

/**
 * Create footer (used on most pages)
 */
export function createFooter() {
  const footer = document.createElement('footer');
  footer.style.padding = '1rem';
  footer.style.fontSize = 'var(--text-xs)';
  footer.style.color = 'var(--color-neutral-400)';
  footer.style.textAlign = 'center';

  const links = document.createElement('div');
  links.style.display = 'flex';
  links.style.flexDirection = 'column';
  links.style.gap = '0.375rem';
  links.style.marginBottom = '0.75rem';

  const linkItems = [
    { label: 'Tentang HaluinAja', path: '/tentang' },
    { label: 'Syarat dan ketentuan', path: '/syarat' },
    { label: 'Kebijakan privasi', path: '/privasi' },
    { label: 'Kredit foto', path: '/kredit-foto' },
    { label: 'Laporkan konten', path: '/privasi' },
  ];

  linkItems.forEach(item => {
    links.appendChild(link(item.path, item.label));
  });

  footer.appendChild(links);

  const note = document.createElement('p');
  note.textContent = 'HaluinAja tidak berafiliasi dengan marketplace atau merek mana pun.';
  note.style.marginBottom = '0.25rem';
  footer.appendChild(note);

  const credit = document.createElement('p');
  credit.textContent = 'HaluinAja · haluinaja.app';
  footer.appendChild(credit);

  return footer;
}

/**
 * Product card component
 */
export function productCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card animate-fade-in';

  const img = document.createElement('img');
  img.className = 'product-img';
  img.loading = 'lazy';
  img.src = product.photo.src;
  if (product.photo.srcSet) img.srcset = product.photo.srcSet;
  img.sizes = '(max-width: 40rem) 50vw, (max-width: 64rem) 25vw, 20vw';
  img.alt = product.photo.alt || product.name;
  card.appendChild(img);

  const info = document.createElement('div');
  info.className = 'product-info';

  const name = document.createElement('div');
  name.className = 'product-name';
  name.textContent = product.name;
  info.appendChild(name);

  const price = document.createElement('div');
  price.className = 'product-price';
  price.textContent = formatIDR(product.priceIdr);
  info.appendChild(price);

  const meta = document.createElement('div');
  meta.className = 'product-meta';

  const rating = document.createElement('span');
  rating.className = 'product-rating';
  const starIcon = document.createElement('span');
  starIcon.className = 'star';
  starIcon.innerHTML = icons.star;
  starIcon.style.fontSize = '0.625rem';
  rating.appendChild(starIcon);
  rating.appendChild(document.createTextNode(` ${product.rating.toFixed(1)}`));

  const sold = document.createElement('span');
  sold.className = 'sold';
  sold.textContent = ` · ${formatCompact(product.sold)} terjual`;

  meta.appendChild(rating);
  meta.appendChild(sold);
  info.appendChild(meta);

  card.appendChild(info);

  card.addEventListener('click', () => navigate(`/p/${product.id}`));

  return card;
}

/**
 * Empty state component
 */
export function emptyState(iconName, title, desc, actionLabel, actionPath) {
  const div = document.createElement('div');
  div.className = 'empty-state';

  const iconEl = document.createElement('div');
  iconEl.className = 'icon';
  iconEl.appendChild(icon(iconName || 'package', 48));
  div.appendChild(iconEl);

  const titleEl = document.createElement('div');
  titleEl.className = 'title';
  titleEl.textContent = title;
  div.appendChild(titleEl);

  if (desc) {
    const descEl = document.createElement('div');
    descEl.className = 'desc';
    descEl.textContent = desc;
    div.appendChild(descEl);
  }

  if (actionLabel && actionPath) {
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary mt-4';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => navigate(actionPath));
    div.appendChild(btn);
  }

  return div;
}

/**
 * Format IDR wrapper — falls back to store/utils
 */
export { formatIDR, formatCompact };
