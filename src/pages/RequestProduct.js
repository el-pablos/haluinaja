/**
 * HaluinAja — Request Product Page (/minta-barang)
 * Request Produk sedang tutup. Tabs: Kirim request / Request saya.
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
  back.addEventListener('click', () => navigate('/'));
  head.appendChild(back);
  const title = document.createElement('span');
  title.style.fontWeight = 'var(--fw-bold)';
  title.style.fontSize = 'var(--text-lg)';
  title.textContent = 'Request Produk';
  head.appendChild(title);
  content.appendChild(head);

  // Tabs
  let activeTab = 'kirim';
  const tabsWrap = document.createElement('div');
  tabsWrap.style.display = 'flex';
  tabsWrap.style.gap = '0.25rem';
  tabsWrap.style.padding = '0.25rem 1rem 0.5rem';

  const tabBody = document.createElement('div');

  function renderTabs() {
    tabsWrap.innerHTML = '';
    ['kirim', 'saya'].forEach(id => {
      const btn = document.createElement('button');
      btn.style.flex = '1';
      btn.style.padding = '0.5rem';
      btn.style.borderRadius = 'var(--radius-lg)';
      btn.style.fontSize = 'var(--text-sm)';
      btn.style.fontWeight = 'var(--fw-medium)';
      btn.style.border = '1px solid var(--color-halu-line)';
      btn.style.background = activeTab === id ? 'var(--color-halu)' : 'transparent';
      btn.style.color = activeTab === id ? '#fff' : 'var(--color-ink)';
      btn.textContent = id === 'kirim' ? 'Kirim request' : 'Request saya';
      btn.addEventListener('click', () => { activeTab = id; renderTabs(); renderBody(); });
      tabsWrap.appendChild(btn);
    });
  }

  function renderBody() {
    tabBody.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'card';
    card.style.textAlign = 'center';

    const ic = document.createElement('div');
    ic.style.fontSize = '3rem';
    ic.style.marginBottom = '0.5rem';
    ic.textContent = '📦';
    card.appendChild(ic);

    const t = document.createElement('div');
    t.style.fontSize = 'var(--text-lg)';
    t.style.fontWeight = 'var(--fw-bold)';
    t.style.color = 'var(--color-halu-deep)';
    t.textContent = 'Request Produk sedang tutup';
    card.appendChild(t);

    const p = document.createElement('p');
    p.style.fontSize = 'var(--text-sm)';
    p.style.color = 'var(--color-neutral-400)';
    p.style.lineHeight = '1.625';
    p.style.marginTop = '0.5rem';
    if (activeTab === 'kirim') {
      p.textContent = 'Saat ini kamu belum bisa mengirim permintaan produk baru. Fitur ini mungkin dibuka lagi nanti. Sementara itu, semua barang halu yang ada di katalog sudah cukup buat isi waktu.';
    } else {
      p.textContent = 'Karena masuk dan daftar sudah ditutup, request kamu tidak bisa disimpan. Tidak ada request yang tertinggal — dan itu oke, karena toko ini cuma buat halu.';
    }
    card.appendChild(p);

    const btn = document.createElement('button');
    btn.className = 'btn btn-primary mt-4';
    btn.textContent = 'Kembali belanja';
    btn.addEventListener('click', () => navigate('/'));
    card.appendChild(btn);

    tabBody.appendChild(card);
  }

  content.appendChild(tabsWrap);
  content.appendChild(tabBody);
  renderTabs();
  renderBody();

  content.appendChild(createFooter());
  return createShell(content, 'home');
}
