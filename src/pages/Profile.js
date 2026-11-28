/**
 * HaluinAja — Profile Page (/saya)
 * Guest user, savings, order count, wallet/favorites/order-status links.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { navigate } from '../router.js';
import { getBalance } from '../store/wallet.js';
import { getOrderCount, getOrdersByStatus } from '../store/orders.js';
import { getFavoritesCount } from '../store/favorites.js';
import { formatIDR } from '../utils/format.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  // Profile header (guest)
  const header = document.createElement('div');
  header.style.textAlign = 'center';
  header.style.padding = '2rem 1rem 1rem';
  const avatar = document.createElement('div');
  avatar.style.width = '4.5rem';
  avatar.style.height = '4.5rem';
  avatar.style.borderRadius = '9999px';
  avatar.style.background = 'var(--color-halu-soft)';
  avatar.style.display = 'inline-flex';
  avatar.style.alignItems = 'center';
  avatar.style.justifyContent = 'center';
  avatar.style.color = 'var(--color-halu)';
  avatar.appendChild(icon('user', 48));
  header.appendChild(avatar);
  const name = document.createElement('div');
  name.style.fontSize = 'var(--text-xl)';
  name.style.fontWeight = 'var(--fw-bold)';
  name.style.marginTop = '0.5rem';
  name.textContent = 'Tamu Halu';
  header.appendChild(name);
  const guest = document.createElement('div');
  guest.style.fontSize = 'var(--text-xs)';
  guest.style.color = 'var(--color-neutral-400)';
  guest.style.marginTop = '0.25rem';
  guest.textContent = 'Belum masuk — dan gak perlu masuk kok';
  header.appendChild(guest);
  content.appendChild(header);

  // Savings card (Rp0 initially — parodi: tidak ada uang asli yang dipungut)
  const saved = 0;
  const savedCard = document.createElement('div');
  savedCard.className = 'card';
  savedCard.style.textAlign = 'center';
  const savedLabel = document.createElement('div');
  savedLabel.style.fontSize = 'var(--text-sm)';
  savedLabel.style.color = 'var(--color-neutral-400)';
  savedLabel.textContent = 'Uang yang kamu hemat';
  savedCard.appendChild(savedLabel);
  const savedVal = document.createElement('div');
  savedVal.style.fontSize = 'var(--text-2xl)';
  savedVal.style.fontWeight = 'var(--fw-black)';
  savedVal.style.color = 'var(--color-halu-deep)';
  savedVal.textContent = formatIDR(saved);
  savedCard.appendChild(savedVal);
  content.appendChild(savedCard);

  // Stats row: orders + favorites
  const stats = document.createElement('div');
  stats.style.display = 'flex';
  stats.style.gap = '0.5rem';
  stats.style.padding = '0 0.5rem';

  const orderCount = getOrderCount();
  const favCount = getFavoritesCount();

  stats.appendChild(statCard('Pesanan', String(orderCount), 'package', () => navigate('/pesanan')));
  stats.appendChild(statCard('Favorit', String(favCount), 'heart', () => navigate('/favorit')));
  content.appendChild(stats);

  // Wallet link
  content.appendChild(menuRow('wallet', 'Saldo Halu', formatIDR(getBalance()), '/dompet'));
  content.appendChild(menuRow('heart', 'Favorit', `${favCount} produk`, '/favorit'));

  // Order status links
  const orderHead = document.createElement('div');
  orderHead.className = 'section-header';
  orderHead.innerHTML = '<div class="section-title">Status pesanan</div>';
  content.appendChild(orderHead);

  const statusLinks = [
    { label: 'Belum bayar', status: 'unpaid', path: '/pesanan' },
    { label: 'Dikemas', status: 'packed', path: '/pesanan' },
    { label: 'Dikirim', status: 'shipped', path: '/pesanan' },
    { label: 'Beri penilaian', status: 'arrived', path: '/pesanan' },
  ];
  const statusList = document.createElement('div');
  statusList.style.padding = '0 0.5rem';
  statusLinks.forEach(s => {
    const count = getOrdersByStatus(s.status).length;
    statusList.appendChild(menuRow('package', s.label, count > 0 ? `${count} pesanan` : 'Lihat', s.path));
  });
  content.appendChild(statusList);

  // Other links
  const otherHead = document.createElement('div');
  otherHead.className = 'section-header';
  otherHead.innerHTML = '<div class="section-title">Lainnya</div>';
  content.appendChild(otherHead);
  const otherList = document.createElement('div');
  otherList.style.padding = '0 0.5rem';
  otherList.appendChild(menuRow('settings', 'Pengaturan', '', '/pengaturan'));
  otherList.appendChild(menuRow('info', 'Tentang HaluinAja', '', '/tentang'));
  content.appendChild(otherList);

  // Footer note
  const note = document.createElement('p');
  note.style.textAlign = 'center';
  note.style.padding = '1rem';
  note.style.fontSize = 'var(--text-xs)';
  note.style.color = 'var(--color-neutral-400)';
  note.textContent = 'Masuk dan daftar sudah ditutup. Toko sekarang jalan tanpa akun.';
  content.appendChild(note);

  content.appendChild(createFooter());
  return createShell(content, 'me');

  function statCard(label, value, iconName, onClick) {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.flex = '1';
    card.style.textAlign = 'center';
    card.style.cursor = 'pointer';
    const ic = icon(iconName, 22);
    ic.style.color = 'var(--color-halu-dark)';
    card.appendChild(ic);
    const val = document.createElement('div');
    val.style.fontSize = 'var(--text-lg)';
    val.style.fontWeight = 'var(--fw-bold)';
    val.style.marginTop = '0.25rem';
    val.textContent = value;
    card.appendChild(val);
    const lbl = document.createElement('div');
    lbl.style.fontSize = 'var(--text-xs)';
    lbl.style.color = 'var(--color-neutral-400)';
    lbl.textContent = label;
    card.appendChild(lbl);
    card.addEventListener('click', onClick);
    return card;
  }

  function menuRow(iconName, title, subtitle, path) {
    const row = document.createElement('div');
    row.className = 'card';
    row.style.padding = '0.75rem 1rem';
    row.style.margin = '0.25rem 0';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.gap = '0.75rem';
    row.style.cursor = 'pointer';
    const ic = icon(iconName, 22);
    ic.style.color = 'var(--color-halu-dark)';
    ic.style.flexShrink = '0';
    row.appendChild(ic);
    const text = document.createElement('div');
    text.style.flex = '1';
    const t = document.createElement('div');
    t.style.fontWeight = 'var(--fw-medium)';
    t.style.fontSize = 'var(--text-sm)';
    t.textContent = title;
    text.appendChild(t);
    if (subtitle) {
      const s = document.createElement('div');
      s.style.fontSize = 'var(--text-xs)';
      s.style.color = 'var(--color-neutral-400)';
      s.textContent = subtitle;
      text.appendChild(s);
    }
    row.appendChild(text);
    const chev = icon('chevronRight', 20);
    chev.style.color = 'var(--color-neutral-400)';
    row.appendChild(chev);
    row.addEventListener('click', () => navigate(path));
    return row;
  }
}
