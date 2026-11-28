/**
 * HaluinAja — Photo Credits Page (/kredit-foto)
 * Lists all photo credits from catalogue data, grouped alphabetically by author.
 */

import { createShell, createFooter, icon, icons, emptyState } from '../components/ui.js';
import { getPhotoCredits, getProducts } from '../store/catalogue.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const head = document.createElement('div');
  head.className = 'section-header';
  head.innerHTML = '<div class="section-title">Kredit Foto</div>';
  content.appendChild(head);

  const intro = document.createElement('p');
  intro.style.fontSize = 'var(--text-sm)';
  intro.style.color = 'var(--color-neutral-400)';
  intro.style.padding = '0 1rem 0.5rem';
  intro.style.lineHeight = '1.5';
  intro.textContent = 'Semua foto produk di HaluinAja diambil dari sumber terbuka dengan lisensi masing-masing. Berikut kredit untuk setiap foto, diurutkan berdasarkan nama pembuat.';
  content.appendChild(intro);

  const credits = getPhotoCredits();

  if (credits.length === 0) {
    content.appendChild(emptyState('package', 'Belum ada kredit', 'Foto produk akan muncul di sini setelah katalog dimuat.'));
    content.appendChild(createFooter());
    return createShell(content, 'about');
  }

  // Group by author (first letter)
  const grouped = {};
  credits.forEach(c => {
    const letter = (c.author[0] || '#').toUpperCase();
    if (!grouped[letter]) grouped[letter] = [];
    grouped[letter].push(c);
  });

  const total = getProducts().length;
  const countEl = document.createElement('div');
  countEl.style.fontSize = 'var(--text-xs)';
  countEl.style.color = 'var(--color-neutral-400)';
  countEl.style.padding = '0 1rem 0.5rem';
  countEl.textContent = `${credits.length} foto unik dari ${total} produk`;
  content.appendChild(countEl);

  Object.keys(grouped).sort().forEach(letter => {
    const group = grouped[letter];
    const letterHead = document.createElement('div');
    letterHead.style.padding = '0.75rem 1rem 0.25rem';
    letterHead.style.fontSize = 'var(--text-sm)';
    letterHead.style.fontWeight = 'var(--fw-bold)';
    letterHead.style.color = 'var(--color-halu-deep)';
    letterHead.textContent = letter;
    content.appendChild(letterHead);

    group.forEach(c => {
      const row = document.createElement('div');
      row.className = 'card';
      row.style.padding = '0.75rem 1rem';
      row.style.margin = '0.25rem 0.5rem';

      const author = document.createElement('div');
      author.style.fontWeight = 'var(--fw-semibold)';
      author.style.fontSize = 'var(--text-sm)';
      author.textContent = c.author;
      row.appendChild(author);

      const license = document.createElement('div');
      license.style.fontSize = 'var(--text-xs)';
      license.style.color = 'var(--color-neutral-400)';
      license.style.marginTop = '0.125rem';
      license.textContent = `Lisensi: ${c.license}`;
      row.appendChild(license);

      if (c.licenseUrl) {
        const linkEl = document.createElement('a');
        linkEl.href = c.licenseUrl;
        linkEl.target = '_blank';
        linkEl.rel = 'noopener noreferrer';
        linkEl.style.fontSize = 'var(--text-xs)';
        linkEl.style.color = 'var(--color-halu-dark)';
        linkEl.style.display = 'inline-block';
        linkEl.style.marginTop = '0.25rem';
        linkEl.style.wordBreak = 'break-all';
        linkEl.textContent = 'Lihat lisensi sumber';
        row.appendChild(linkEl);
      }
      content.appendChild(row);
    });
  });

  const note = document.createElement('p');
  note.style.fontSize = 'var(--text-xs)';
  note.style.color = 'var(--color-neutral-400)';
  note.style.padding = '1rem';
  note.style.textAlign = 'center';
  note.textContent = 'HaluinAja tidak mengklaim kepemilikan foto. Lisensi asli dari sumber tetap berlaku.';
  content.appendChild(note);

  content.appendChild(createFooter());
  return createShell(content, 'about');
}
