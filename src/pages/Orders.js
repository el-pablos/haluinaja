/**
 * HaluinAja — Orders Page (/pesanan)
 * Tab filters by status, order cards, empty state.
 * Order items are cart-line snapshots resolved against the catalogue.
 */

import { createShell, createFooter, icon, emptyState } from '../components/ui.js';
import { getOrdersByStatus, getStatusTabs, getStatusLabel } from '../store/orders.js';
import { getProductById } from '../store/catalogue.js';
import { formatIDR, formatDateTime } from '../utils/format.js';

const EMPTY_DESC = 'Checkout dulu. Penjual mengemas pesananmu sekitar 20 detik, lalu langsung dikirim.';

/** Unit price for an order item snapshot (base + variant add-ons). */
function unitPrice(item) {
  const product = getProductById(item.productId);
  if (!product) return item.priceIdr || 0;
  let price = product.priceIdr;
  (product.variants || []).forEach((v, i) => {
    const sel = item.variantSelections && item.variantSelections[i];
    const opt = v.options.find(o => o.name === sel);
    if (opt) price += opt.addIdr || 0;
  });
  return price;
}

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<div class="section-title">Pesanan</div>';
  content.appendChild(header);

  const tabs = getStatusTabs();
  let activeTab = tabs.length ? tabs[0].id : 'unpaid';

  const tabsWrap = document.createElement('div');
  tabsWrap.style.display = 'flex';
  tabsWrap.style.gap = '0.25rem';
  tabsWrap.style.padding = '0.25rem 1rem 0.5rem';
  tabsWrap.style.overflowX = 'auto';
  tabsWrap.style.scrollbarWidth = 'none';

  const listWrap = document.createElement('div');

  function renderTabBtns() {
    tabsWrap.innerHTML = '';
    tabs.forEach(tab => {
      const btn = document.createElement('button');
      btn.style.flexShrink = '0';
      btn.style.padding = '0.4rem 0.875rem';
      btn.style.borderRadius = '9999px';
      btn.style.fontSize = 'var(--text-sm)';
      btn.style.fontWeight = 'var(--fw-medium)';
      btn.style.whiteSpace = 'nowrap';
      btn.style.border = '1px solid var(--color-halu-line)';
      btn.style.background = activeTab === tab.id ? 'var(--color-halu)' : 'transparent';
      btn.style.color = activeTab === tab.id ? '#fff' : 'var(--color-ink)';
      btn.textContent = tab.label;
      btn.addEventListener('click', () => {
        activeTab = tab.id;
        renderTabBtns();
        renderList();
      });
      tabsWrap.appendChild(btn);
    });
  }

  function renderList() {
    listWrap.innerHTML = '';
    const orders = getOrdersByStatus(activeTab);
    if (orders.length === 0) {
      listWrap.appendChild(emptyState('package', 'Belum ada pesanan', EMPTY_DESC, 'Belanja sekarang', '/'));
      return;
    }
    orders.forEach(order => {
      const card = document.createElement('div');
      card.className = 'card';

      // Shop + status
      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.alignItems = 'center';
      top.style.justifyContent = 'space-between';
      top.style.marginBottom = '0.5rem';

      const shop = document.createElement('div');
      shop.style.display = 'flex';
      shop.style.alignItems = 'center';
      shop.style.gap = '0.5rem';
      shop.appendChild(icon('package', 18));
      const shopName = document.createElement('span');
      shopName.style.fontWeight = 'var(--fw-semibold)';
      shopName.textContent = order.shopName || 'Toko Halu';
      shop.appendChild(shopName);
      top.appendChild(shop);

      const statusBadge = document.createElement('span');
      statusBadge.style.fontSize = 'var(--text-xs)';
      statusBadge.style.fontWeight = 'var(--fw-semibold)';
      statusBadge.style.padding = '0.25rem 0.625rem';
      statusBadge.style.borderRadius = '9999px';
      statusBadge.style.background = statusColor(order.status);
      statusBadge.style.color = '#fff';
      statusBadge.textContent = getStatusLabel(order.status);
      top.appendChild(statusBadge);
      card.appendChild(top);

      // Items (resolved from catalogue)
      (order.items || []).forEach(item => {
        const product = getProductById(item.productId);
        const price = unitPrice(item);
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.gap = '0.75rem';
        row.style.padding = '0.5rem 0';
        row.style.borderTop = '1px solid var(--color-halu-line)';

        const img = document.createElement('img');
        img.src = (product && product.photo && product.photo.src) || '';
        img.alt = (product && product.photo && product.photo.alt) || (product ? product.name : item.productId);
        img.loading = 'lazy';
        img.style.width = '3rem';
        img.style.height = '3rem';
        img.style.borderRadius = 'var(--radius-md)';
        img.style.objectFit = 'cover';
        img.style.flexShrink = '0';
        row.appendChild(img);

        const info = document.createElement('div');
        info.style.flex = '1';
        info.style.minWidth = '0';
        const name = document.createElement('div');
        name.style.fontSize = 'var(--text-xs)';
        name.style.lineHeight = '1.3';
        name.style.display = '-webkit-box';
        name.style.webkitLineClamp = '2';
        name.style.webkitBoxOrient = 'vertical';
        name.style.overflow = 'hidden';
        name.textContent = product ? product.name : item.productId;
        info.appendChild(name);
        const qty = document.createElement('div');
        qty.style.fontSize = 'var(--text-xs)';
        qty.style.color = 'var(--color-neutral-400)';
        qty.textContent = `${item.quantity} × ${formatIDR(price)}`;
        info.appendChild(qty);
        row.appendChild(info);
        card.appendChild(row);
      });

      // Total + date
      const foot = document.createElement('div');
      foot.style.display = 'flex';
      foot.style.justifyContent = 'space-between';
      foot.style.alignItems = 'center';
      foot.style.paddingTop = '0.5rem';
      foot.style.borderTop = '1px solid var(--color-halu-line)';
      foot.style.marginTop = '0.25rem';
      const date = document.createElement('span');
      date.style.fontSize = 'var(--text-xs)';
      date.style.color = 'var(--color-neutral-400)';
      date.textContent = formatDateTime(order.createdAt);
      foot.appendChild(date);
      const total = document.createElement('span');
      total.style.fontWeight = 'var(--fw-bold)';
      total.style.color = 'var(--color-halu-deep)';
      total.textContent = formatIDR(order.total);
      foot.appendChild(total);
      card.appendChild(foot);

      listWrap.appendChild(card);
    });
  }

  content.appendChild(tabsWrap);
  content.appendChild(listWrap);
  renderTabBtns();
  renderList();

  content.appendChild(createFooter());
  return createShell(content, 'orders');
}

function statusColor(status) {
  switch (status) {
    case 'unpaid': return 'var(--color-red-600)';
    case 'packed': return 'var(--color-amber-500)';
    case 'shipped': return 'var(--color-sky-600)';
    case 'arrived': return 'var(--color-emerald-600)';
    case 'cancelled': return 'var(--color-neutral-500)';
    default: return 'var(--color-neutral-500)';
  }
}
