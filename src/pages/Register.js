/**
 * HaluinAja — Register Page (/saya/daftar)
 * Masuk dan daftar sudah ditutup (same as login).
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { navigate } from '../router.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.alignItems = 'center';
  head.style.gap = '0.5rem';
  head.style.padding = '0.75rem 1rem';
  const back = document.createElement('button');
  back.className = 'btn btn-ghost';
  back.style.padding = '0.25rem';
  back.appendChild(icon('chevronLeft', 24));
  back.addEventListener('click', () => navigate('/saya'));
  head.appendChild(back);
  const title = document.createElement('span');
  title.style.fontWeight = 'var(--fw-bold)';
  title.style.fontSize = 'var(--text-lg)';
  title.textContent = 'Daftar';
  head.appendChild(title);
  content.appendChild(head);

  content.appendChild(closedCard());

  content.appendChild(createFooter());
  return createShell(content, 'me');
}

function closedCard() {
  const card = document.createElement('div');
  card.className = 'card';
  card.style.textAlign = 'center';

  const ic = document.createElement('div');
  ic.style.fontSize = '3rem';
  ic.style.marginBottom = '0.5rem';
  ic.textContent = '🔒';
  card.appendChild(ic);

  const title = document.createElement('div');
  title.style.fontSize = 'var(--text-lg)';
  title.style.fontWeight = 'var(--fw-bold)';
  title.style.color = 'var(--color-halu-deep)';
  title.textContent = 'Masuk dan daftar sudah ditutup';
  card.appendChild(title);

  const body = document.createElement('p');
  body.style.fontSize = 'var(--text-sm)';
  body.style.color = 'var(--color-neutral-400)';
  body.style.lineHeight = '1.625';
  body.style.marginTop = '0.5rem';
  body.textContent = 'Toko sekarang jalan tanpa akun. Kamu tetap bisa belanja, checkout, dan lihat pesanan sebagai Tamu Halu. Tidak perlu nama, email, atau kata sandi. Semua data cuma tersimpan di perangkatmu sendiri.';
  card.appendChild(body);

  const btn = document.createElement('button');
  btn.className = 'btn btn-primary mt-4';
  btn.textContent = 'Kembali ke profil';
  btn.addEventListener('click', () => navigate('/saya'));
  card.appendChild(btn);

  return card;
}
