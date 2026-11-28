/**
 * HaluinAja — Favorites Page (/favorit)
 * Favorited products in a grid; empty state when none.
 */

import { createShell, createFooter, productCard, emptyState } from '../components/ui.js';
import { getFavorites } from '../store/favorites.js';
import { getProductById } from '../store/catalogue.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  // getFavorites() returns product ids — resolve to full product objects.
  const favs = getFavorites()
    .map(id => getProductById(id))
    .filter(Boolean);

  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = `<div class="section-title">Favorit${favs.length ? ` · ${favs.length}` : ''}</div>`;
  content.appendChild(header);

  if (favs.length === 0) {
    content.appendChild(emptyState(
      'heart',
      'Belum ada favorit',
      'Ketuk ikon hati di produk mana saja. Gratis, seperti semua yang ada di sini.',
      'Cari barang halu',
      '/cari'
    ));
  } else {
    const grid = document.createElement('div');
    grid.className = 'product-grid';
    favs.forEach(p => grid.appendChild(productCard(p)));
    content.appendChild(grid);
  }

  content.appendChild(createFooter());

  return createShell(content, 'favorites');
}
