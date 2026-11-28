/**
 * HaluinAja — Notifications Page (/notifikasi)
 * Notification list with category filters.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { getNotificationsByCategory, getNotificationCategories } from '../store/notifications.js';
import { formatRelative } from '../utils/format.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<div class="section-title">Notifikasi</div>';
  content.appendChild(header);

  const categories = getNotificationCategories();
  let activeCat = 'all';

  // Category chips
  const chipsWrap = document.createElement('div');
  chipsWrap.style.display = 'flex';
  chipsWrap.style.gap = '0.5rem';
  chipsWrap.style.padding = '0.25rem 1rem 0.5rem';
  chipsWrap.style.overflowX = 'auto';
  chipsWrap.style.scrollbarWidth = 'none';

  const listWrap = document.createElement('div');

  function renderChips() {
    chipsWrap.innerHTML = '';
    const labels = { all: 'Semua', 'Promo halu': 'Promo halu', 'Update pesanan': 'Update pesanan' };
    categories.forEach(cat => {
      const chip = document.createElement('button');
      chip.style.flexShrink = '0';
      chip.style.padding = '0.4rem 0.875rem';
      chip.style.borderRadius = '9999px';
      chip.style.fontSize = 'var(--text-sm)';
      chip.style.fontWeight = 'var(--fw-medium)';
      chip.style.whiteSpace = 'nowrap';
      chip.style.border = '1px solid var(--color-halu-line)';
      chip.style.background = activeCat === cat ? 'var(--color-halu)' : 'transparent';
      chip.style.color = activeCat === cat ? '#fff' : 'var(--color-ink)';
      chip.textContent = labels[cat] || cat;
      chip.addEventListener('click', () => {
        activeCat = cat;
        renderChips();
        renderList();
      });
      chipsWrap.appendChild(chip);
    });
  }

  function renderList() {
    listWrap.innerHTML = '';
    const notifs = getNotificationsByCategory(activeCat);
    if (notifs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = '<div class="icon">🔔</div><div class="title">Belum ada notifikasi</div><div class="desc">Notifikasi halu akan muncul di sini.</div>';
      listWrap.appendChild(empty);
      return;
    }
    notifs.forEach(n => {
      const row = document.createElement('div');
      row.className = 'card';
      row.style.padding = '0.75rem 1rem';
      row.style.margin = '0.25rem 0.5rem';
      row.style.display = 'flex';
      row.style.gap = '0.75rem';
      if (!n.read) row.style.background = 'var(--color-halu-soft)';

      const dot = document.createElement('div');
      dot.style.width = '2.25rem';
      dot.style.height = '2.25rem';
      dot.style.borderRadius = '9999px';
      dot.style.background = n.category === 'Promo halu' ? 'var(--color-halu)' : 'var(--color-emerald-600)';
      dot.style.color = '#fff';
      dot.style.display = 'flex';
      dot.style.alignItems = 'center';
      dot.style.justifyContent = 'center';
      dot.style.flexShrink = '0';
      dot.appendChild(icon(n.category === 'Promo halu' ? 'zap' : 'package', 18));
      row.appendChild(dot);

      const body = document.createElement('div');
      body.style.flex = '1';
      body.style.minWidth = '0';
      const title = document.createElement('div');
      title.style.fontWeight = 'var(--fw-semibold)';
      title.style.fontSize = 'var(--text-sm)';
      title.textContent = n.title;
      body.appendChild(title);
      const text = document.createElement('div');
      text.style.fontSize = 'var(--text-xs)';
      text.style.color = 'var(--color-neutral-400)';
      text.style.marginTop = '0.125rem';
      text.style.lineHeight = '1.4';
      text.textContent = n.body;
      body.appendChild(text);
      const meta = document.createElement('div');
      meta.style.fontSize = 'var(--text-xs)';
      meta.style.color = 'var(--color-neutral-400)';
      meta.style.marginTop = '0.25rem';
      meta.textContent = `${n.category} · ${formatRelative(n.timestamp)}`;
      body.appendChild(meta);
      row.appendChild(body);

      listWrap.appendChild(row);
    });
  }

  content.appendChild(chipsWrap);
  content.appendChild(listWrap);
  renderChips();
  renderList();

  content.appendChild(createFooter());
  return createShell(content, 'notif');
}
