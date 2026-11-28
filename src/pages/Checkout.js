/**
 * HaluinAja — Checkout Page (/checkout)
 * Selected items, Saldo Halu payment, creates orders per shop, clears cart.
 */

import { createShell, createFooter, icon, emptyState } from '../components/ui.js';
import { navigate, replace } from '../router.js';
import { getCart, getCartByShop } from '../store/cart.js';
import { priceFor } from '../store/commerce.js';
import { getProductById, getShopName } from '../store/catalogue.js';
import { getBalance, topUp } from '../store/wallet.js';
import { payCheckout } from '../store/orders.js';
import { formatIDR } from '../utils/format.js';

function getBuyNowLine(query) {
  const product = getProductById(query.get('product'));
  const variantSelections = query.getAll('variant');
  const variants = product?.variants ?? [];
  if (!product || variants.length !== variantSelections.length || variants.some((variant, index) =>
    !variant.options.some(option => option.name === variantSelections[index]))) return [];
  return [{ id: product.id, productId: product.id, shopId: product.shopId, variantSelections, quantity: 1 }];
}

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const query = new URLSearchParams(window.location.search);
  const fromCart = !query.has('product');
  const items = fromCart ? getCart() : getBuyNowLine(query);
  const groups = getCartByShop(items);
  const total = items.reduce((sum, item) => sum + (priceFor(item) ?? 0) * item.quantity, 0);
  const valid = Number.isSafeInteger(total) && total > 0 && items.every(item => priceFor(item) !== null);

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
  header.innerHTML = '<h2 class="section-title">Checkout</h2>';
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
      const price = priceFor(item);
      const lineTotal = (price ?? 0) * item.quantity;
      subtotal += lineTotal;

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '0.75rem';
      row.style.padding = '0.5rem 0';
      row.style.borderTop = '1px solid var(--color-halu-line)';

      const img = document.createElement('img');
      if (product?.photo?.src) img.src = product.photo.src;
      img.alt = '';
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
      if (item.variantSelections.length) {
        const variant = document.createElement('div');
        variant.style.fontSize = 'var(--text-sm)';
        variant.textContent = item.variantSelections.join(' · ');
        info.appendChild(variant);
      }

      const qtyPrice = document.createElement('div');
      qtyPrice.style.fontSize = 'var(--text-xs)';
      qtyPrice.style.color = 'var(--color-neutral-400)';
      qtyPrice.style.marginTop = '0.125rem';
      qtyPrice.textContent = price === null ? 'Produk tidak tersedia' : `${item.quantity} × ${formatIDR(price)}`;
      info.appendChild(qtyPrice);
      row.appendChild(info);

      const lineTotalEl = document.createElement('span');
      lineTotalEl.style.fontWeight = 'var(--fw-semibold)';
      lineTotalEl.style.fontSize = 'var(--text-sm)';
      lineTotalEl.style.whiteSpace = 'nowrap';
      lineTotalEl.textContent = price === null ? '—' : formatIDR(lineTotal);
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
  const payCard = document.createElement('section');
  payCard.className = 'card';

  const payHead = document.createElement('h3');
  payCard.setAttribute('aria-labelledby', 'checkout-method');
  payHead.id = 'checkout-method';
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
  methodName.innerHTML = '<strong>Saldo Halu</strong> · Simulasi';
  const balanceText = document.createElement('div');
  balanceText.style.fontSize = 'var(--text-sm)';
  methodName.appendChild(balanceText);
  methodLeft.appendChild(methodName);
  method.appendChild(methodLeft);

  const methodNote = document.createElement('p');
  methodNote.id = 'checkout-simulation';
  methodNote.style.marginTop = '0.5rem';
  methodNote.textContent = 'Hanya saldo fiktif yang dipakai. Tidak ada uang asli, data pembayaran, atau barang yang dikirim.';
  payCard.append(method, methodNote);
  content.appendChild(payCard);

  // Total + pay button
  const summary = document.createElement('div');
  summary.className = 'card';


  const totalRow = document.createElement('div');
  totalRow.style.display = 'flex';
  totalRow.style.justifyContent = 'space-between';
  totalRow.style.flexWrap = 'wrap';
  totalRow.style.marginBottom = '0.75rem';
  const tl = document.createElement('span');
  tl.style.color = 'var(--color-ink)';
  tl.textContent = 'Total bayar';
  totalRow.appendChild(tl);
  const tv = document.createElement('span');
  tv.style.fontSize = 'var(--text-xl)';
  tv.style.fontWeight = 'var(--fw-black)';
  tv.style.color = 'var(--color-halu-deep)';
  tv.textContent = valid ? formatIDR(total) : '—';
  totalRow.appendChild(tv);
  summary.appendChild(totalRow);

  const payBtn = document.createElement('button');
  payBtn.type = 'button';
  payBtn.setAttribute('aria-describedby', 'checkout-simulation');
  payBtn.className = 'btn btn-primary btn-block';
  const topup = document.createElement('details');
  topup.style.marginTop = '0.75rem';
  const topupTitle = document.createElement('summary');
  topupTitle.style.cssText = 'cursor:pointer;padding-block:0.625rem;color:var(--color-halu-deep)';
  topupTitle.textContent = 'Isi Saldo Halu (gratis)';
  const topupNote = document.createElement('p');
  topupNote.textContent = 'Isi kekurangan saldo fiktif. Ini belum membayar pesananmu.';
  topupNote.style.marginBottom = '0.5rem';
  const topupBtn = document.createElement('button');
  topupBtn.type = 'button';
  topupBtn.className = 'btn btn-secondary btn-block';
  topup.append(topupTitle, topupNote, topupBtn);
  const feedback = document.createElement('p');
  feedback.setAttribute('role', 'status');
  feedback.style.marginTop = '0.5rem';

  function syncBalance() {
    const balance = getBalance();
    const shortfall = Math.max(0, total - balance);
    balanceText.textContent = `Saldo: ${formatIDR(balance)}`;
    payBtn.disabled = !valid || shortfall > 0;
    payBtn.textContent = !valid ? 'Pembayaran tidak tersedia' : shortfall ? 'Saldo Halu kurang' : 'Bayar pakai Saldo Halu';
    topup.hidden = !valid || !shortfall;
    topupBtn.textContent = `Isi ${formatIDR(shortfall)}`;
    return shortfall;
  }
  syncBalance();
  if (!valid) feedback.textContent = 'Periksa produk di keranjang sebelum membayar.';

  topupBtn.addEventListener('click', () => {
    const amount = syncBalance();
    if (!amount) return;
    const before = getBalance();
    const after = topUp(amount, 'Isi Saldo Halu saat checkout');
    if (after === before) {
      feedback.textContent = 'Saldo tidak tersimpan. Coba isi lagi.';
      return;
    }
    topup.open = false;
    syncBalance();
    feedback.textContent = 'Saldo Halu terisi. Periksa total, lalu pilih Bayar pakai Saldo Halu.';
    payBtn.focus();
  });

  const checkoutId = history.state?.haluCheckoutId ?? (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`);
  history.replaceState({ ...history.state, haluCheckoutId: checkoutId }, '');
  payBtn.addEventListener('click', () => {
    if (payBtn.disabled) return;
    payBtn.disabled = true;
    const { status } = payCheckout(items, { total, fromCart, id: checkoutId });
    if (status === 'paid') { replace(`/pesanan?dibayar=${encodeURIComponent(checkoutId)}`); return; }
    syncBalance();
    feedback.textContent = status === 'insufficient' ? 'Saldo Halu kurang. Isi saldo fiktif untuk melanjutkan.'
      : status === 'changed' ? 'Keranjang berubah. Kembali ke keranjang untuk memeriksa total terbaru.'
      : 'Pembayaran tidak tersimpan. Saldo tidak dipotong. Coba lagi.';
    if (status === 'changed') payBtn.disabled = true;
  });
  const back = document.createElement('a');
  back.className = 'btn btn-ghost btn-block';
  back.href = '/keranjang';
  back.textContent = 'Kembali ke keranjang';
  back.addEventListener('click', event => { event.preventDefault(); navigate('/keranjang'); });
  summary.append(payBtn, topup, feedback, back);
  content.appendChild(summary);

  const note = document.createElement('p');
  note.style.textAlign = 'center';
  note.style.padding = '0.5rem 1rem';
  note.style.fontSize = 'var(--text-xs)';
  note.style.color = 'var(--color-neutral-400)';
  note.textContent = 'Pembayaran simulasi. Uang aslimu tetap utuh.';
  content.appendChild(note);

  content.appendChild(createFooter());
  return createShell(content, 'home');
}
