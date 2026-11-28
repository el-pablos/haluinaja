/**
 * HaluinAja — Appearance Page (/tampilan)
 * 7 theme options, Terang/Gelap mode toggle, no "ikut sistem".
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { navigate } from '../router.js';
import { THEMES, getTheme, setTheme, getDarkMode, setDarkMode } from '../store/settings.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  // Back + title
  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.alignItems = 'center';
  head.style.gap = '0.5rem';
  head.style.padding = '0.75rem 1rem';
  const back = document.createElement('button');
  back.className = 'btn btn-ghost';
  back.style.padding = '0.25rem';
  back.appendChild(icon('chevronLeft', 24));
  back.addEventListener('click', () => navigate('/pengaturan'));
  head.appendChild(back);
  const title = document.createElement('span');
  title.style.fontWeight = 'var(--fw-bold)';
  title.style.fontSize = 'var(--text-lg)';
  title.textContent = 'Tampilan';
  head.appendChild(title);
  content.appendChild(head);

  // Theme section
  const themeHead = document.createElement('div');
  themeHead.className = 'section-header';
  themeHead.innerHTML = '<div class="section-title">Tema</div>';
  content.appendChild(themeHead);

  const currentTheme = getTheme();
  const themeList = document.createElement('div');
  themeList.style.padding = '0 0.5rem';

  THEMES.forEach(theme => {
    const row = document.createElement('div');
    row.className = 'card';
    row.style.padding = '0.75rem 1rem';
    row.style.margin = '0.25rem 0';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.gap = '0.75rem';
    row.style.cursor = 'pointer';

    // Color swatch
    const swatch = document.createElement('div');
    swatch.style.width = '2rem';
    swatch.style.height = '2rem';
    swatch.style.borderRadius = '9999px';
    swatch.style.flexShrink = '0';
    swatch.style.border = '1px solid var(--color-halu-line)';
    swatch.style.background = themeSwatch(theme.id);
    row.appendChild(swatch);

    const text = document.createElement('div');
    text.style.flex = '1';
    text.style.minWidth = '0';
    const name = document.createElement('div');
    name.style.fontWeight = 'var(--fw-semibold)';
    name.style.fontSize = 'var(--text-sm)';
    name.textContent = theme.name;
    text.appendChild(name);
    const desc = document.createElement('div');
    desc.style.fontSize = 'var(--text-xs)';
    desc.style.color = 'var(--color-neutral-400)';
    desc.textContent = theme.desc;
    text.appendChild(desc);
    row.appendChild(text);

    if (theme.id === currentTheme) {
      const check = icon('check', 20);
      check.style.color = 'var(--color-halu)';
      row.appendChild(check);
    }

    row.addEventListener('click', () => {
      setTheme(theme.id);
      navigate('/tampilan');
    });
    themeList.appendChild(row);
  });
  content.appendChild(themeList);

  // Mode section
  const modeHead = document.createElement('div');
  modeHead.className = 'section-header';
  modeHead.innerHTML = '<div class="section-title">Mode</div>';
  content.appendChild(modeHead);

  const currentDark = getDarkMode();
  const modeRow = document.createElement('div');
  modeRow.className = 'card';
  modeRow.style.padding = '0.75rem 1rem';
  modeRow.style.margin = '0 0.5rem';
  modeRow.style.display = 'flex';
  modeRow.style.gap = '0.5rem';

  const lightBtn = document.createElement('button');
  lightBtn.className = 'btn btn-block';
  lightBtn.style.flexDirection = 'column';
  lightBtn.style.background = !currentDark ? 'var(--color-halu)' : 'var(--color-halu-soft)';
  lightBtn.style.color = !currentDark ? '#fff' : 'var(--color-ink)';
  lightBtn.appendChild(icon('home', 20));
  const lightLbl = document.createElement('span');
  lightLbl.textContent = 'Terang';
  lightBtn.appendChild(lightLbl);
  lightBtn.addEventListener('click', () => { setDarkMode(false); navigate('/tampilan'); });
  modeRow.appendChild(lightBtn);

  const darkBtn = document.createElement('button');
  darkBtn.className = 'btn btn-block';
  darkBtn.style.flexDirection = 'column';
  darkBtn.style.background = currentDark ? 'var(--color-halu)' : 'var(--color-halu-soft)';
  darkBtn.style.color = currentDark ? '#fff' : 'var(--color-ink)';
  const darkIcon = icon('palette', 20);
  darkBtn.appendChild(darkIcon);
  const darkLbl = document.createElement('span');
  darkLbl.textContent = 'Gelap';
  darkBtn.appendChild(darkLbl);
  darkBtn.addEventListener('click', () => { setDarkMode(true); navigate('/tampilan'); });
  modeRow.appendChild(darkBtn);

  content.appendChild(modeRow);

  // Info
  const info = document.createElement('div');
  info.className = 'card';
  info.style.fontSize = 'var(--text-sm)';
  info.style.color = 'var(--color-neutral-400)';
  info.style.lineHeight = '1.5';
  const infoIc = icon('info', 18);
  infoIc.style.color = 'var(--color-halu-dark)';
  info.appendChild(infoIc);
  const infoSpan = document.createElement('span');
  infoSpan.textContent = ' Gak ada pilihan ikut sistem. Kamu yang memutuskan, bukan HP-mu.';
  info.appendChild(infoSpan);
  content.appendChild(info);

  content.appendChild(createFooter());
  return createShell(content, 'me');
}

function themeSwatch(id) {
  const map = {
    taro: '#8a55d6',
    tangerine: '#ef6c00',
    pandan: '#1f9465',
    'butterfly-pea': '#1a7aa8',
    dragonfruit: '#a31693',
    'palm-sugar': '#b06a12',
    'shaved-ice': '#b52d4a',
  };
  return map[id] || '#8a55d6';
}
