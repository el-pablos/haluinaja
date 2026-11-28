/**
 * HaluinAja — Cart Page (/keranjang)
 * Cart items grouped by shop, quantity controls, item totals, checkout.
 */

import { createShell, createFooter, icon, emptyState } from '../components/ui.js';
import { navigate } from '../router.js';
import { getCart, getCartByShop, updateQuantity, removeFromCart, getCartCount } from '../store/cart.js';
import { getProductById, getShopName } from '../store/catalogue.js';
import { formatIDR } from '../utils/format.js';

/** Resolve a cart line to its unit price (base + variant add-ons). */
function unitPrice(item, product) {
  if (!product) return 0;
  let price = product.priceIdr;
  (product.variants || []).forEach((v, i) => {
    const sel = item.variantSelections[i];
    const opt = v.options.find(o => o.name === sel);
    if (opt) price += opt.addIdr || 0;
  });
  return price;
}

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const items = getCart();

  if (items.length === 0) {
    content.appendChild(emptyState(
      'cart',
      'Keranjang belanjamu kosong',
      'Isi saja, gratis. Uang aslimu tetap utuh.',
      'Belanja sekarang',
      '/'
    ));

    const note = document.createElement('p');
    note.style.textAlign = 'center';
    note.style.padding = '0 1rem 2rem';
    note.style.fontSize = 'var(--text-sm)';
    note.style.color = 'var(--color-neutral-400)';
    note.textContent = 'Uang aslimu tetap utuh.';
    content.appendChild(note);

    content.appendChild(createFooter());
    return createShell(content, 'home');
  }

  // Header
  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<div class="section-title">Keranjang</div>';
  content.appendChild(header);

  const groups = getCartByShop();
  let grandTotal = 0;

  Object.keys(groups).forEach(shopId => {
    const groupItems = groups[shopId];
    const shopCard = document.createElement('div');
    shopCard.className = 'card';

    const shopHead = document.createElement('div');
    shopHead.style.display = 'flex';
    shopHead.style.alignItems = 'center';
    shopHead.style.gap = '0.5rem';
    shopHead.style.marginBottom = '0.75rem';
    shopHead.appendChild(icon('package', 18));
    const shopNameEl = document.createElement('span');
    shopNameEl.style.fontWeight = 'var(--fw-semibold)';
    shopNameEl.textContent = getShopName(shopId);
    shopHead.appendChild(shopNameEl);
    shopCard.appendChild(shopHead);

    let subtotal = 0;

    groupItems.forEach(item => {
      const product = getProductById(item.productId);
      const price = unitPrice(item, product);
      const lineTotal = price * item.quantity;
      subtotal += lineTotal;
      grandTotal += lineTotal;

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '0.75rem';
      row.style.padding = '0.5rem 0';
      row.style.borderTop = '1px solid var(--color-halu-line)';

      const img = document.createElement('img');
      img.src = (product && product.photo && product.photo.src) || '';
      img.alt = (product && product.photo && product.photo.alt) || (product ? product.name : item.productId);
      img.loading = 'lazy';
      img.style.width = '4rem';
      img.style.height = '4rem';
      img.style.borderRadius = 'var(--radius-lg)';
      img.style.objectFit = 'cover';
      img.style.background = 'var(--color-photo-matte)';
      img.style.flexShrink = '0';
      row.appendChild(img);

      const info = document.createElement('div');
      info.style.flex = '1';
      info.style.minWidth = '0';

      const name = document.createElement('div');
      name.style.fontSize = 'var(--text-sm)';
      name.style.lineHeight = '1.3';
      name.style.display = '-webkit-box';
      name.style.webkitLineClamp = '2';
      name.style.webkitBoxOrient = 'vertical';
      name.style.overflow = 'hidden';
      name.textContent = product ? product.name : item.productId;
      info.appendChild(name);

      if (item.variantSelections && item.variantSelections.length) {
        const variant = document.createElement('div');
        variant.style.fontSize = 'var(--text-xs)';
        variant.style.color = 'var(--color-neutral-400)';
        variant.style.marginTop = '0.125rem';
        variant.textContent = item.variantSelections.join(' · ');
        info.appendChild(variant);
      }

      const priceRow = document.createElement('div');
      priceRow.style.display = 'flex';
      priceRow.style.alignItems = 'center';
      priceRow.style.justifyContent = 'space-between';
      priceRow.style.marginTop = '0.375rem';

      const priceEl = document.createElement('span');
      priceEl.style.fontWeight = 'var(--fw-bold)';
      priceEl.style.color = 'var(--color-halu-deep)';
      priceEl.textContent = formatIDR(lineTotal);
      priceRow.appendChild(priceEl);

      // Quantity controls
      const qtyCtrl = document.createElement('div');
      qtyCtrl.style.display = 'flex';
      qtyCtrl.style.alignItems = 'center';
      qtyCtrl.style.gap = '0.5rem';

      const minusBtn = document.createElement('button');
      minusBtn.className = 'btn btn-secondary';
      minusBtn.style.minHeight = '1.75rem';
      minusBtn.style.padding = '0 0.5rem';
      minusBtn.appendChild(icon('minus', 16));
      minusBtn.addEventListener('click', () => {
        updateQuantity(item.id, item.quantity - 1);
        navigate('/keranjang');
      });
      qtyCtrl.appendChild(minusBtn);

      const qtyEl = document.createElement('span');
      qtyEl.style.minWidth = '1.5rem';
      qtyEl.style.textAlign = 'center';
      qtyEl.style.fontWeight = 'var(--fw-semibold)';
      qtyEl.textContent = String(item.quantity);
      qtyCtrl.appendChild(qtyEl);

      const plusBtn = document.createElement('button');
      plusBtn.className = 'btn btn-secondary';
      plusBtn.style.minHeight = '1.75rem';
      plusBtn.style.padding = '0 0.5rem';
      plusBtn.appendChild(icon('plus', 16));
      plusBtn.addEventListener('click', () => {
        updateQuantity(item.id, item.quantity + 1);
        navigate('/keranjang');
      });
      qtyCtrl.appendChild(plusBtn);
      priceRow.appendChild(qtyCtrl);
      info.appendChild(priceRow);
      row.appendChild(info);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'btn btn-ghost';
      removeBtn.style.padding = '0.25rem';
      removeBtn.style.color = 'var(--color-neutral-400)';
      removeBtn.appendChild(icon('trash', 18));
      removeBtn.addEventListener('click', () => {
        removeFromCart(item.id);
        navigate('/keranjang');
      });
      row.appendChild(removeBtn);
      shopCard.appendChild(row);
    });

    // Shop subtotal
    const sub = document.createElement('div');
    sub.style.display = 'flex';
    sub.style.justifyContent = 'space-between';
    sub.style.padding = '0.5rem 0 0';
    sub.style.borderTop = '1px solid var(--color-halu-line)';
    sub.style.marginTop = '0.5rem';
    sub.style.fontSize = 'var(--text-sm)';
    const sl = document.createElement('span');
    sl.style.color = 'var(--color-neutral-400)';
    sl.textContent = 'Subtotal toko';
    sub.appendChild(sl);
    const sv = document.createElement('span');
    sv.style.fontWeight = 'var(--fw-semibold)';
    sv.textContent = formatIDR(subtotal);
    sub.appendChild(sv);
    shopCard.appendChild(sub);

    content.appendChild(shopCard);
  });

  // Grand total + checkout
  const checkoutBar = document.createElement('div');
  checkoutBar.className = 'card';
  checkoutBar.style.position = 'sticky';
  checkoutBar.style.bottom = '4.5rem';
  checkoutBar.style.zIndex = '5';

  const totalRow = document.createElement('div');
  totalRow.style.display = 'flex';
  totalRow.style.justifyContent = 'space-between';
  totalRow.style.alignItems = 'center';
  totalRow.style.marginBottom = '0.75rem';
  const tl = document.createElement('div');
  tl.innerHTML = '<div style="font-size:var(--text-xs);color:var(--color-neutral-400)">Total bayar</div>';
  totalRow.appendChild(tl);
  const tv = document.createElement('div');
  tv.style.fontSize = 'var(--text-xl)';
  tv.style.fontWeight = 'var(--fw-black)';
  tv.style.color = 'var(--color-halu-deep)';
  tv.textContent = formatIDR(grandTotal);
  totalRow.appendChild(tv);
  checkoutBar.appendChild(totalRow);

  const checkoutBtn = document.createElement('button');
  checkoutBtn.className = 'btn btn-primary btn-block';
  checkoutBtn.textContent = 'Checkout';
  checkoutBtn.addEventListener('click', () => navigate('/checkout'));
  checkoutBar.appendChild(checkoutBtn);
  content.appendChild(checkoutBar);

  const note = document.createElement('p');
  note.style.textAlign = 'center';
  note.style.padding = '0.5rem 1rem';
  note.style.fontSize = 'var(--text-xs)';
  note.style.color = 'var(--color-neutral-400)';
  note.textContent = 'Uang aslimu tetap utuh.';
  content.appendChild(note);

  content.appendChild(createFooter());
  return createShell(content, 'home');
}
