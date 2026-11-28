/**
 * HaluinAja — Checkout Page (/checkout)
 * Selected items, Saldo Halu payment, creates orders per shop, clears cart.
 */

import { createShell, createFooter, icon, emptyState } from '../components/ui.js';
import { navigate } from '../router.js';
import { getCart, getCartByShop, getCartTotal, clearCart } from '../store/cart.js';
import { getProductById, getShopName } from '../store/catalogue.js';
import { getBalance, spend } from '../store/wallet.js';
import { createOrder } from '../store/orders.js';
import { formatIDR } from '../utils/format.js';

/** Resolve a cart line to its unit price (base + variant add-ons). */
function unitPrice(item) {
  const product = getProductById(item.productId);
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
  const groups = getCartByShop();
  const total = getCartTotal(unitPrice);

  // Empty cart
  if (items.length === 0) {
    content.appendChild(emptyState(
      'package',
      'Belum ada produk yang dipilih',
      'Pilih produk di keranjang dulu buat checkout.',
      'Kembali ke Keranjang',
      '/keranjang'
    ));
    content.appendChild(createFooter());
    return createShell(content, 'home');
  }

  // Header
  const header = document.createElement('div');
  header.className = 'section-header';
  header.innerHTML = '<div class="section-title">Checkout</div>';
  content.appendChild(header);

  // Items summary per shop
  Object.keys(groups).forEach(shopId => {
    const groupItems = groups[shopId];
    let subtotal = 0;

    const card = document.createElement('div');
    card.className = 'card';

    const shopHead = document.createElement('div');
    shopHead.style.fontWeight = 'var(--fw-semibold)';
    shopHead.style.marginBottom = '0.5rem';
    shopHead.style.display = 'flex';
    shopHead.style.alignItems = 'center';
    shopHead.style.gap = '0.5rem';
    shopHead.appendChild(icon('package', 18));
    const shopNameSpan = document.createElement('span');
    shopNameSpan.textContent = getShopName(shopId);
    shopHead.appendChild(shopNameSpan);
    card.appendChild(shopHead);

    groupItems.forEach(item => {
      const product = getProductById(item.productId);
      const price = unitPrice(item);
      const lineTotal = price * item.quantity;
      subtotal += lineTotal;

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '0.75rem';
      row.style.padding = '0.5rem 0';
      row.style.borderTop = '1px solid var(--color-halu-line)';

      const img = document.createElement('img');
      img.src = (product && product.photo && product.photo.src) || '';
      img.alt = (product && product.photo && product.photo.alt) || (product ? product.name : item.productId);
      img.loading = 'lazy';
      img.style.width = '3rem';
      img.style.height = '3rem';
      img.style.borderRadius = 'var(--radius-md)';
      img.style.objectFit = 'cover';
      img.style.flexShrink = '0';
      row.appendChild(img);

      const info = document.createElement('div');
      info.style.flex = '1';
      info.style.minWidth = '0';
      const name = document.createElement('div');
      name.style.fontSize = 'var(--text-xs)';
      name.style.lineHeight = '1.3';
      name.style.display = '-webkit-box';
      name.style.webkitLineClamp = '2';
      name.style.webkitBoxOrient = 'vertical';
      name.style.overflow = 'hidden';
      name.textContent = product ? product.name : item.productId;
      info.appendChild(name);

      const qtyPrice = document.createElement('div');
      qtyPrice.style.fontSize = 'var(--text-xs)';
      qtyPrice.style.color = 'var(--color-neutral-400)';
      qtyPrice.style.marginTop = '0.125rem';
      qtyPrice.textContent = `${item.quantity} × ${formatIDR(price)}`;
      info.appendChild(qtyPrice);
      row.appendChild(info);

      const lineTotalEl = document.createElement('span');
      lineTotalEl.style.fontWeight = 'var(--fw-semibold)';
      lineTotalEl.style.fontSize = 'var(--text-sm)';
      lineTotalEl.style.whiteSpace = 'nowrap';
      lineTotalEl.textContent = formatIDR(lineTotal);
      row.appendChild(lineTotalEl);
      card.appendChild(row);
    });

    const sub = document.createElement('div');
    sub.style.display = 'flex';
    sub.style.justifyContent = 'space-between';
    sub.style.paddingTop = '0.5rem';
    sub.style.borderTop = '1px solid var(--color-halu-line)';
    sub.style.marginTop = '0.25rem';
    sub.style.fontSize = 'var(--text-sm)';
    const sl = document.createElement('span');
    sl.style.color = 'var(--color-neutral-400)';
    sl.textContent = 'Subtotal';
    sub.appendChild(sl);
    const sv = document.createElement('span');
    sv.style.fontWeight = 'var(--fw-semibold)';
    sv.textContent = formatIDR(subtotal);
    sub.appendChild(sv);
    card.appendChild(sub);
    content.appendChild(card);
  });

  // Payment method — Saldo Halu
  const balance = getBalance();
  const payCard = document.createElement('div');
  payCard.className = 'card';

  const payHead = document.createElement('div');
  payHead.style.fontWeight = 'var(--fw-semibold)';
  payHead.style.marginBottom = '0.75rem';
  payHead.textContent = 'Metode pembayaran';
  payCard.appendChild(payHead);

  const method = document.createElement('div');
  method.style.display = 'flex';
  method.style.alignItems = 'center';
  method.style.justifyContent = 'space-between';
  method.style.padding = '0.75rem';
  method.style.border = '1px solid var(--color-halu-line)';
  method.style.borderRadius = 'var(--radius-lg)';
  method.style.background = 'var(--color-halu-soft)';

  const methodLeft = document.createElement('div');
  methodLeft.style.display = 'flex';
  methodLeft.style.alignItems = 'center';
  methodLeft.style.gap = '0.5rem';
  const walletIcon = icon('wallet', 22);
  walletIcon.style.color = 'var(--color-halu-dark)';
  methodLeft.appendChild(walletIcon);
  const methodName = document.createElement('div');
  methodName.innerHTML = `<div style="font-weight:var(--fw-semibold)">Saldo Halu</div><div style="font-size:var(--text-xs);color:var(--color-neutral-400)">Saldo: ${formatIDR(balance)}</div>`;
  methodLeft.appendChild(methodName);
  method.appendChild(methodLeft);

  const checkMark = icon('check', 20);
  checkMark.style.color = 'var(--color-halu)';
  method.appendChild(checkMark);
  payCard.appendChild(method);
  content.appendChild(payCard);

  // Total + pay button
  const summary = document.createElement('div');
  summary.className = 'card';
  summary.style.position = 'sticky';
  summary.style.bottom = '4.5rem';

  const totalRow = document.createElement('div');
  totalRow.style.display = 'flex';
  totalRow.style.justifyContent = 'space-between';
  totalRow.style.marginBottom = '0.75rem';
  const tl = document.createElement('span');
  tl.style.color = 'var(--color-neutral-400)';
  tl.textContent = 'Total bayar';
  totalRow.appendChild(tl);
  const tv = document.createElement('span');
  tv.style.fontSize = 'var(--text-xl)';
  tv.style.fontWeight = 'var(--fw-black)';
  tv.style.color = 'var(--color-halu-deep)';
  tv.textContent = formatIDR(total);
  totalRow.appendChild(tv);
  summary.appendChild(totalRow);

  const insufficient = balance < total;
  const payBtn = document.createElement('button');
  payBtn.className = 'btn btn-primary btn-block';
  payBtn.textContent = insufficient ? 'Saldo Halu kurang' : 'Bayar pakai Saldo Halu';
  payBtn.disabled = insufficient;

  if (insufficient) {
    const tip = document.createElement('div');
    tip.style.fontSize = 'var(--text-xs)';
    tip.style.color = 'var(--color-neutral-400)';
    tip.style.textAlign = 'center';
    tip.style.marginTop = '0.5rem';
    const tipLink = document.createElement('a');
    tipLink.href = '/dompet/isi';
    tipLink.textContent = 'Isi saldomu dulu — gratis kok';
    tipLink.style.color = 'var(--color-halu-dark)';
    tipLink.style.fontWeight = 'var(--fw-medium)';
    tipLink.addEventListener('click', (e) => { e.preventDefault(); navigate('/dompet/isi'); });
    tip.appendChild(tipLink);
    summary.appendChild(tip);
  }

  payBtn.addEventListener('click', () => {
    // Deduct from wallet (spend guards against overdraft, returns boolean)
    const ok = spend(total, 'checkout', `Pembayaran ${Object.keys(groups).length} pesanan`);
    if (!ok) return;
    // Create one order per shop
    Object.keys(groups).forEach(shopId => {
      const groupItems = groups[shopId];
      const shopSubtotal = groupItems.reduce((s, it) => s + unitPrice(it) * it.quantity, 0);
      createOrder({
        shopId,
        shopName: getShopName(shopId),
        items: groupItems,
        total: shopSubtotal,
        paid: true,
      });
    });
    clearCart();
    navigate('/pesanan');
  });

  summary.appendChild(payBtn);
  content.appendChild(summary);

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
