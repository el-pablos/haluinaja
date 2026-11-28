/**
 * HaluinAja — Settings Page (/pengaturan)
 * Install, appearance, lab, toggles, clear data, legal links.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { navigate } from '../router.js';
import { getSettings, setSetting, getThemeName, getDarkMode, clearData } from '../store/settings.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const settings = getSettings();

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<div class="section-title">Pengaturan</div>';
  content.appendChild(header);

  // Build a list of rows
  const list = document.createElement('div');
  list.style.padding = '0 0.5rem';

  // --- Pasang aplikasi ---
  list.appendChild(makeRow({
    icon: 'download',
    title: 'Pasang aplikasi',
    subtitle: 'Gratis, tanpa toko aplikasi',
    onClick: () => alert('Pasang HaluinAja ke layar utama dari menu browser (Tambah ke Layar Utama). Gratis, tanpa toko aplikasi.'),
  }));

  // --- Tampilan ---
  list.appendChild(makeRow({
    icon: 'palette',
    title: 'Tampilan',
    subtitle: `${getThemeName(settings.theme)} · ${getDarkMode() ? 'Gelap' : 'Terang'}`,
    chevron: true,
    onClick: () => navigate('/tampilan'),
  }));

  // --- Lab Performa ---
  list.appendChild(makeRow({
    icon: 'flask',
    title: 'Lab Performa',
    subtitle: 'Eksperimen performa HaluinAja',
    chevron: true,
    onClick: () => alert('Lab Performa: fitur eksperimental sedang dimasak. Nanti ada di sini.'),
  }));

  // --- Efek suara (toggle) ---
  list.appendChild(makeRow({
    icon: 'zap',
    title: 'Efek suara',
    subtitle: 'Bunyi klik dan efek halu',
    toggle: settings.soundEffects,
    onToggle: (val) => setSetting('soundEffects', val),
  }));

  // --- Telepon kurir (toggle) ---
  list.appendChild(makeRow({
    icon: 'phone',
    title: 'Telepon kurir',
    subtitle: 'Panggil kurir lewat aplikasi (halu)',
    toggle: settings.courierCall,
    onToggle: (val) => setSetting('courierCall', val),
  }));

  // --- Hapus data belanja ---
  list.appendChild(makeRow({
    icon: 'trash',
    title: 'Hapus data belanja',
    subtitle: 'Bersihkan keranjang, pesanan, saldo, dan favorit',
    danger: true,
    chevron: true,
    onClick: () => {
      if (confirm('Hapus semua data belanja? Keranjang, pesanan, saldo, dan favorit akan terhapus. Uang aslimu memang tetap utuh — karena memang gak pernah berkurang.')) {
        clearData();
        alert('Data belanja sudah dibersihkan.');
        navigate('/');
      }
    },
  }));

  content.appendChild(list);

  // --- Legal links ---
  const legalHead = document.createElement('div');
  legalHead.className = 'section-header';
  legalHead.innerHTML = '<div class="section-title">Lainnya</div>';
  content.appendChild(legalHead);

  const legalList = document.createElement('div');
  legalList.style.padding = '0 0.5rem';

  const legalLinks = [
    { icon: 'info', title: 'Tentang HaluinAja', path: '/tentang' },
    { icon: 'shield', title: 'Syarat dan ketentuan', path: '/syarat' },
    { icon: 'shield', title: 'Kebijakan privasi', path: '/privasi' },
    { icon: 'info', title: 'Kredit foto', path: '/kredit-foto' },
  ];
  legalLinks.forEach(item => {
    legalList.appendChild(makeRow({
      icon: item.icon,
      title: item.title,
      chevron: true,
      onClick: () => navigate(item.path),
    }));
  });
  content.appendChild(legalList);

  content.appendChild(createFooter());
  return createShell(content, 'me');

  // --- Row factory ---
  function makeRow(opts) {
    const row = document.createElement('div');
    row.className = 'card';
    row.style.padding = '0.75rem 1rem';
    row.style.margin = '0.25rem 0';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.gap = '0.75rem';
    row.style.cursor = opts.onClick ? 'pointer' : 'default';

    const ic = icon(opts.icon, 22);
    ic.style.color = opts.danger ? 'var(--color-red-600)' : 'var(--color-halu-dark)';
    ic.style.flexShrink = '0';
    row.appendChild(ic);

    const text = document.createElement('div');
    text.style.flex = '1';
    text.style.minWidth = '0';
    const title = document.createElement('div');
    title.style.fontWeight = 'var(--fw-medium)';
    title.style.fontSize = 'var(--text-sm)';
    title.style.color = opts.danger ? 'var(--color-red-600)' : 'var(--color-ink)';
    title.textContent = opts.title;
    text.appendChild(title);
    if (opts.subtitle) {
      const sub = document.createElement('div');
      sub.style.fontSize = 'var(--text-xs)';
      sub.style.color = 'var(--color-neutral-400)';
      sub.textContent = opts.subtitle;
      text.appendChild(sub);
    }
    row.appendChild(text);

    if (opts.toggle !== undefined) {
      row.appendChild(makeToggle(opts.toggle, opts.onToggle));
    } else if (opts.chevron) {
      const chev = icon('chevronRight', 20);
      chev.style.color = 'var(--color-neutral-400)';
      row.appendChild(chev);
    }

    if (opts.onClick) {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.toggle-switch')) return;
        opts.onClick();
      });
    }
    return row;
  }

  function makeToggle(on, onToggle) {
    const wrap = document.createElement('button');
    wrap.className = 'toggle-switch';
    wrap.style.width = '2.75rem';
    wrap.style.height = '1.5rem';
    wrap.style.borderRadius = '9999px';
    wrap.style.background = on ? 'var(--color-halu)' : 'var(--color-neutral-300)';
    wrap.style.position = 'relative';
    wrap.style.flexShrink = '0';
    wrap.style.transition = 'background 0.15s';

    const knob = document.createElement('span');
    knob.style.position = 'absolute';
    knob.style.top = '0.125rem';
    knob.style.left = on ? '1.375rem' : '0.125rem';
    knob.style.width = '1.25rem';
    knob.style.height = '1.25rem';
    knob.style.borderRadius = '9999px';
    knob.style.background = '#fff';
    knob.style.transition = 'left 0.15s';
    wrap.appendChild(knob);

    let state = on;
    wrap.addEventListener('click', (e) => {
      e.stopPropagation();
      state = !state;
      wrap.style.background = state ? 'var(--color-halu)' : 'var(--color-neutral-300)';
      knob.style.left = state ? '1.375rem' : '0.125rem';
      if (onToggle) onToggle(state);
    });
    return wrap;
  }
}
