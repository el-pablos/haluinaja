/**
 * HaluinAja — Search Page (/cari)
 * Search input + category filter chips + product grid results.
 */

import { createShell, createFooter, productCard, icon, icons, emptyState } from '../components/ui.js';
import { navigate } from '../router.js';
import { searchProducts, getCategories } from '../store/catalogue.js';

export function render(params = {}) {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const initialQuery = (params && params.q) || '';
  const selectedCategory = (params && params.category) || '';
  const categories = getCategories();

  // --- Search bar ---
  const searchWrap = document.createElement('div');
  searchWrap.style.padding = '0.75rem 1rem';
  searchWrap.style.background = 'var(--color-surface)';
  searchWrap.style.position = 'sticky';
  searchWrap.style.top = '3.5rem';
  searchWrap.style.zIndex = '10';

  const searchInputWrap = document.createElement('div');
  searchInputWrap.style.display = 'flex';
  searchInputWrap.style.alignItems = 'center';
  searchInputWrap.style.gap = '0.5rem';
  searchInputWrap.style.background = 'var(--color-halu-soft)';
  searchInputWrap.style.border = '1px solid var(--color-halu-line)';
  searchInputWrap.style.borderRadius = 'var(--radius-xl)';
  searchInputWrap.style.padding = '0.5rem 0.75rem';

  const searchIcon = icon('search', 20);
  searchIcon.style.color = 'var(--color-neutral-400)';
  searchIcon.style.flexShrink = '0';
  searchInputWrap.appendChild(searchIcon);

  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'form-input';
  input.placeholder = 'Cari barang halu...';
  input.value = initialQuery;
  input.style.border = 'none';
  input.style.background = 'transparent';
  input.style.boxShadow = 'none';
  input.style.flex = '1';
  input.style.padding = '0';
  input.setAttribute('aria-label', 'Cari produk');
  searchInputWrap.appendChild(input);

  searchWrap.appendChild(searchInputWrap);
  content.appendChild(searchWrap);

  // --- Category chips ---
  const chipsWrap = document.createElement('div');
  chipsWrap.style.display = 'flex';
  chipsWrap.style.gap = '0.5rem';
  chipsWrap.style.padding = '0.5rem 1rem';
  chipsWrap.style.overflowX = 'auto';
  chipsWrap.style.scrollbarWidth = 'none';

  const allChip = makeChip('Semua', selectedCategory === '', () => {
    rerender('', '');
  });
  chipsWrap.appendChild(allChip);

  categories.forEach(cat => {
    chipsWrap.appendChild(makeChip(cat.label, selectedCategory === cat.id, () => {
      rerender(input.value.trim(), cat.id);
    }));
  });
  content.appendChild(chipsWrap);

  // --- Results container ---
  const resultsWrap = document.createElement('div');

  function rerender(query, category) {
    // Update chip active states
    const chips = chipsWrap.querySelectorAll('.chip');
    chips.forEach((c, i) => {
      const isActive = i === 0 ? !category : (category && categories[i - 1] && categories[i - 1].id === category);
      c.classList.toggle('active', isActive);
    });

    resultsWrap.innerHTML = '';
    const results = searchProducts(query, category);

    if (results.length === 0) {
      resultsWrap.appendChild(emptyState(
        'search',
        'Barang halu gak ketemu',
        query ? `Gak ada hasil untuk "${query}". Coba kata lain, atau pilih kategori lain.` : 'Ketik sesuatu atau pilih kategori buat mulai berburu barang halu.'
      ));
      return;
    }

    // Result count
    const countEl = document.createElement('div');
    countEl.style.padding = '0.5rem 1rem';
    countEl.style.fontSize = 'var(--text-xs)';
    countEl.style.color = 'var(--color-neutral-400)';
    countEl.textContent = `${results.length} barang halu ditemukan`;
    resultsWrap.appendChild(countEl);

    const grid = document.createElement('div');
    grid.className = 'product-grid';
    results.slice(0, 60).forEach(p => grid.appendChild(productCard(p)));
    resultsWrap.appendChild(grid);

    // Load more
    let loaded = 60;
    if (results.length > loaded) {
      const sentinel = document.createElement('div');
      sentinel.style.height = '1px';
      resultsWrap.appendChild(sentinel);
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          const next = results.slice(loaded, loaded + 60);
          next.forEach(p => grid.appendChild(productCard(p)));
          loaded += next.length;
          if (loaded >= results.length) obs.disconnect();
        }
      }, { rootMargin: '200px' });
      obs.observe(sentinel);
    }
  }

  content.appendChild(resultsWrap);

  // Initial render
  rerender(initialQuery, selectedCategory);

  // Live search
  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => rerender(input.value.trim(), getActiveCategory()), 250);
  });

  function getActiveCategory() {
    const active = chipsWrap.querySelector('.chip.active');
    if (!active || active.textContent === 'Semua') return '';
    const idx = Array.from(chipsWrap.querySelectorAll('.chip')).indexOf(active) - 1;
    return categories[idx] ? categories[idx].id : '';
  }

  content.appendChild(createFooter());

  function makeChip(label, active, onClick) {
    const chip = document.createElement('button');
    chip.className = 'chip' + (active ? ' active' : '');
    chip.textContent = label;
    chip.style.flexShrink = '0';
    chip.style.padding = '0.375rem 0.875rem';
    chip.style.borderRadius = '9999px';
    chip.style.fontSize = 'var(--text-sm)';
    chip.style.fontWeight = 'var(--fw-medium)';
    chip.style.whiteSpace = 'nowrap';
    chip.style.border = '1px solid var(--color-halu-line)';
    chip.style.background = active ? 'var(--color-halu)' : 'var(--color-surface)';
    chip.style.color = active ? '#fff' : 'var(--color-ink)';
    chip.addEventListener('click', onClick);
    return chip;
  }

  // Sync chip styles helper
  const style = document.createElement('style');
  style.textContent = '.chip{cursor:pointer;transition:all .15s}';
  // (chips use inline styles already; this is a no-op safety)

  return createShell(content, 'home');
}
