/**
 * HaluinAja — My Requests Page (/request-produk/saya)
 * Masuk dan daftar sudah ditutup.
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
  back.addEventListener('click', () => navigate('/minta-barang'));
  head.appendChild(back);
  const title = document.createElement('span');
  title.style.fontWeight = 'var(--fw-bold)';
  title.style.fontSize = 'var(--text-lg)';
  title.textContent = 'Request saya';
  head.appendChild(title);
  content.appendChild(head);

  const card = document.createElement('div');
  card.className = 'card';
  card.style.textAlign = 'center';

  const ic = document.createElement('div');
  ic.style.fontSize = '3rem';
  ic.style.marginBottom = '0.5rem';
  ic.textContent = '🔒';
  card.appendChild(ic);

  const t = document.createElement('div');
  t.style.fontSize = 'var(--text-lg)';
  t.style.fontWeight = 'var(--fw-bold)';
  t.style.color = 'var(--color-halu-deep)';
  t.textContent = 'Masuk dan daftar sudah ditutup';
  card.appendChild(t);

  const p = document.createElement('p');
  p.style.fontSize = 'var(--text-sm)';
  p.style.color = 'var(--color-neutral-400)';
  p.style.lineHeight = '1.625';
  p.style.marginTop = '0.5rem';
  p.textContent = 'Karena tidak ada akun, request kamu tidak bisa disimpan atau ditampilkan di sini. Request Produk juga sedang tutup. Tapi tenang — semua barang halu di katalog sudah cukup buat isi waktu.';
  card.appendChild(p);

  const btn = document.createElement('button');
  btn.className = 'btn btn-primary mt-4';
  btn.textContent = 'Kembali ke Request Produk';
  btn.addEventListener('click', () => navigate('/minta-barang'));
  card.appendChild(btn);

  content.appendChild(card);

  content.appendChild(createFooter());
  return createShell(content, 'home');
}
