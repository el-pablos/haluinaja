/**
 * HaluinAja — Orders Page (/pesanan)
 * Tab filters by status, order cards, empty state.
 * Order items are cart-line snapshots resolved against the catalogue.
 */

import { createShell, createFooter, icon, emptyState } from '../components/ui.js';
import { getOrders, getStatusTabs, getStatusLabel } from '../store/orders.js';
import { unitPrice } from '../store/commerce.js';
import { getProductById } from '../store/catalogue.js';
import { formatIDR, formatDateTime } from '../utils/format.js';

const EMPTY_DESC = 'Belanja dulu untuk melihat pesanan simulasimu di sini.';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<h2 class="section-title">Pesanan</h2>';
  content.appendChild(header);

  const orders = getOrders();
  const receiptId = new URLSearchParams(window.location.search).get('dibayar');
  if (receiptId && orders.some(order => order.paid && order.checkoutId === receiptId)) {
    const receipt = document.createElement('p');
    receipt.className = 'card';
    receipt.tabIndex = -1;
    receipt.setAttribute('role', 'status');
    receipt.textContent = 'Pembayaran simulasi berhasil. Hanya Saldo Halu yang dipotong.';
    content.appendChild(receipt);
    requestAnimationFrame(() => receipt.focus());
  }
  const tabs = [{ id: 'all', label: 'Semua' }, ...getStatusTabs()];
  let activeTab = 'all';

  const tabsWrap = document.createElement('div');
  tabsWrap.setAttribute('role', 'group');
  tabsWrap.setAttribute('aria-label', 'Filter status pesanan');
  tabsWrap.style.display = 'flex';
  tabsWrap.style.flexWrap = 'wrap';
  tabsWrap.style.gap = '0.25rem';
  tabsWrap.style.padding = '0.25rem 1rem 0.5rem';

  const listWrap = document.createElement('div');
  listWrap.id = 'order-list';

  function renderTabBtns() {
    tabs.forEach(tab => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.flexShrink = '0';
      btn.style.minHeight = '2.75rem';
      btn.setAttribute('aria-controls', listWrap.id);
      btn.setAttribute('aria-pressed', String(activeTab === tab.id));
      btn.dataset.status = tab.id;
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
        for (const filter of tabsWrap.children) {
          const selected = filter.dataset.status === activeTab;
          filter.setAttribute('aria-pressed', String(selected));
          filter.style.background = selected ? 'var(--color-halu)' : 'transparent';
          filter.style.color = selected ? '#fff' : 'var(--color-ink)';
        }
        renderList();
      });
      tabsWrap.appendChild(btn);
    });
  }

  let rendered;
  function renderList() {
    const all = getOrders();
    const visible = activeTab === 'all' ? all : all.filter(order => order.status === activeTab);
    const view = JSON.stringify([activeTab, visible.map(order => [order.id, order.status])]);
    if (view === rendered) return;
    rendered = view;
    listWrap.replaceChildren();
    if (visible.length === 0) {
      listWrap.appendChild(emptyState('package', 'Belum ada pesanan', EMPTY_DESC, 'Belanja sekarang', '/'));
      return;
    }
    visible.forEach(order => {
      const card = document.createElement('div');
      card.className = 'card';

      // Shop + status
      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.alignItems = 'center';
      top.style.justifyContent = 'space-between';
      top.style.marginBottom = '0.5rem';
      top.style.flexWrap = 'wrap';
      top.style.gap = '0.25rem';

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
      statusBadge.style.background = 'var(--color-halu-soft)';
      statusBadge.style.color = 'var(--color-halu-deep)';
      statusBadge.textContent = getStatusLabel(order.status);
      top.appendChild(statusBadge);
      card.appendChild(top);

      // Items (resolved from catalogue)
      (order.items || []).forEach(item => {
        const product = getProductById(item.productId);
        const price = item.priceIdr ?? unitPrice(product, item.variantSelections);
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.gap = '0.75rem';
        row.style.padding = '0.5rem 0';
        row.style.borderTop = '1px solid var(--color-halu-line)';

        const img = document.createElement('img');
        if (product?.photo?.src) img.src = product.photo.src;
        img.alt = '';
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
        if (item.variantSelections?.length) {
          const variant = document.createElement('div');
          variant.textContent = item.variantSelections.join(' · ');
          info.appendChild(variant);
        }
        const qty = document.createElement('div');
        qty.style.fontSize = 'var(--text-xs)';
        qty.style.color = 'var(--color-neutral-400)';
        qty.textContent = price === null ? `${item.quantity} unit` : `${item.quantity} × ${formatIDR(price)}`;
        info.appendChild(qty);
        row.appendChild(info);
        card.appendChild(row);
      });

      // Total + date
      const foot = document.createElement('div');
      foot.style.display = 'flex';
      foot.style.justifyContent = 'space-between';
      foot.style.alignItems = 'center';
      foot.style.flexWrap = 'wrap';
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
  const timer = hasPendingProgress() ? setInterval(() => {
    renderList();
    if (!hasPendingProgress()) clearInterval(timer);
  }, 1000) : null;
  return { element: createShell(content, 'orders'), cleanup: () => clearInterval(timer) };
}

function hasPendingProgress() {
  return getOrders().some(order => order.paidAt && ['packed', 'shipped'].includes(order.status));
}
