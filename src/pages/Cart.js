/**
 * HaluinAja — Cart Page (/keranjang)
 * Cart items grouped by shop, quantity controls, item totals, checkout.
 */

import { createShell, createFooter, icon, emptyState } from '../components/ui.js';
import { navigate } from '../router.js';
import { getCart, getCartByShop, updateQuantity, removeFromCart, MAX_CART_QUANTITY } from '../store/cart.js';
import { unitPrice } from '../store/commerce.js';
import { getProductById, getShopName } from '../store/catalogue.js';
import { formatIDR } from '../utils/format.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';
  const body = document.createElement('div');
  const feedback = document.createElement('p');
  feedback.setAttribute('role', 'status');
  feedback.className = 'sr-only';
  feedback.style.cssText = 'margin-inline:1rem;font-size:var(--text-sm)';
  content.append(body, feedback, createFooter());

  function refresh(action, message, getNextFocus) {
    try {
      action();
      const focus = getNextFocus();
      focus?.focus({ preventScroll: true });
      feedback.className = 'sr-only';
      feedback.textContent = message();
    } catch {
      feedback.className = '';
      feedback.textContent = 'Keranjang tidak tersimpan. Coba lagi.';
    }
  }

  renderItems(body, refresh);
  return createShell(content, 'home');
}

function renderItems(content, refresh) {
  content.replaceChildren();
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

    return;
  }

  // Header
  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<h2 class="section-title">Keranjang</h2>';
  content.appendChild(header);

  const groups = getCartByShop(items);
  let grandTotal = 0;
  let allAvailable = true;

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
      const price = unitPrice(product, item.variantSelections);
      allAvailable &&= price !== null;
      const lineTotal = (price ?? 0) * item.quantity;
      subtotal += lineTotal;
      grandTotal += lineTotal;

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '0.75rem';
      row.style.padding = '0.5rem 0';
      row.style.borderTop = '1px solid var(--color-halu-line)';

      const img = document.createElement('img');
      if (product?.photo?.src) img.src = product.photo.src;
      img.alt = '';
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
      priceRow.className = 'cart-price-row';
      priceRow.style.display = 'flex';
      priceRow.style.alignItems = 'center';
      priceRow.style.justifyContent = 'space-between';
      priceRow.style.marginTop = '0.375rem';

      const priceEl = document.createElement('span');
      priceEl.style.fontWeight = 'var(--fw-bold)';
      priceEl.style.color = 'var(--color-halu-deep)';
      priceEl.textContent = price === null ? 'Produk tidak tersedia' : formatIDR(lineTotal);
      priceRow.appendChild(priceEl);

      // Quantity controls
      const qtyCtrl = document.createElement('div');
      qtyCtrl.style.display = 'flex';
      qtyCtrl.style.alignItems = 'center';
      qtyCtrl.style.gap = '0.25rem';
      qtyCtrl.style.flexWrap = 'wrap';
      qtyCtrl.setAttribute('role', 'group');
      qtyCtrl.setAttribute('aria-label', `Jumlah ${name.textContent}${item.variantSelections.length ? `, ${item.variantSelections.join(' · ')}` : ''}`);

      const minusBtn = document.createElement('button');
      minusBtn.className = 'btn btn-secondary';
      minusBtn.type = 'button';
      minusBtn.style.cssText = 'min-width:2.75rem;padding:0';
      minusBtn.setAttribute('aria-label', 'Kurangi jumlah');
      minusBtn.appendChild(icon('minus', 16));
      minusBtn.addEventListener('click', () => change(-1, minusBtn, plusBtn));
      qtyCtrl.appendChild(minusBtn);

      const qtyEl = document.createElement('span');
      qtyEl.style.minWidth = '1.5rem';
      qtyEl.style.textAlign = 'center';
      qtyEl.style.fontWeight = 'var(--fw-semibold)';
      qtyEl.textContent = String(item.quantity);
      qtyCtrl.appendChild(qtyEl);

      const plusBtn = document.createElement('button');
      plusBtn.className = 'btn btn-secondary';
      plusBtn.type = 'button';
      plusBtn.style.cssText = 'min-width:2.75rem;padding:0';
      plusBtn.setAttribute('aria-label', 'Tambah jumlah');
      plusBtn.appendChild(icon('plus', 16));
      plusBtn.addEventListener('click', () => change(1, plusBtn, minusBtn));
      qtyCtrl.appendChild(plusBtn);
      priceRow.appendChild(qtyCtrl);
      info.appendChild(priceRow);
      row.appendChild(info);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'btn btn-ghost';
      removeBtn.type = 'button';
      removeBtn.style.cssText = 'min-width:2.75rem;padding:0';
      removeBtn.setAttribute('aria-label', `Hapus ${name.textContent}${item.variantSelections.length ? `, ${item.variantSelections.join(' · ')}` : ''}`);
      removeBtn.appendChild(icon('trash', 18));
      removeBtn.addEventListener('click', () => {
        const priorButtons = [...content.querySelectorAll('button[aria-label^="Hapus "]')];
        const current = priorButtons.indexOf(removeBtn);
        refresh(() => {
          removeFromCart(item.id);
          renderItems(content, refresh);
        }, () => 'Produk dihapus dari keranjang.', () => {
          const buttons = content.querySelectorAll('button[aria-label^="Hapus "]');
          return buttons[Math.min(current, buttons.length - 1)] ?? content.querySelector('a, button');
        });
      });
      qtyCtrl.appendChild(removeBtn);
      shopCard.appendChild(row);

      function sync(quantity) {
        qtyEl.textContent = String(quantity);
        minusBtn.disabled = quantity <= 1;
        plusBtn.disabled = quantity >= MAX_CART_QUANTITY;
        if (price !== null) priceEl.textContent = formatIDR(price * quantity);
      }
      sync(item.quantity);
      function change(delta, button, alternate) {
        const hadFocus = document.activeElement === button;
        refresh(() => {
          const current = getCart().find(line => line.id === item.id);
          if (!current) { renderItems(content, refresh); return; }
          const updated = updateQuantity(item.id,
            Math.min(Math.max(current.quantity + delta, 1), Math.max(current.quantity, MAX_CART_QUANTITY)));
          const next = updated.find(line => line.id === item.id).quantity;
          const changed = (next - item.quantity) * (price ?? 0);
          item.quantity = next;
          sync(next);
          subtotal += changed;
          grandTotal += changed;
          sv.textContent = formatIDR(subtotal);
          tv.textContent = formatIDR(grandTotal);
        }, () => `Jumlah ${item.quantity}. Total bayar ${tv.textContent}.`,
        () => hadFocus && button.disabled ? alternate : null);
      }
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

  const totalRow = document.createElement('div');
  totalRow.style.display = 'flex';
  totalRow.style.justifyContent = 'space-between';
  totalRow.style.alignItems = 'center';
  totalRow.style.flexWrap = 'wrap';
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
  checkoutBtn.disabled = !allAvailable;
  if (!allAvailable) {
    const warning = document.createElement('p');
    warning.textContent = 'Hapus produk yang tidak tersedia sebelum checkout.';
    checkoutBar.appendChild(warning);
  }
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

}
