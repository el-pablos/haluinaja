/**
 * HaluinAja — Product Detail Page
 * Shows full product info, variants, shop, specs, add to cart, buy now
 */

import { createShell, createFooter, icon, icons, emptyState } from '../components/ui.js';
import { navigate } from '../router.js';
import { getProductById, getShopInfo } from '../store/catalogue.js';
import { addToCart, getCartCount } from '../store/cart.js';
import { toggleFavorite, isFavorite } from '../store/favorites.js';
import { getBalance, spend, topUp } from '../store/wallet.js';
import { createOrder } from '../store/orders.js';
import { formatIDR } from '../utils/format.js';

const SHOP_NAMES = {
  'halu-official': 'Halu Official',
  'sabar-jaya': 'Sabar Jaya',
  'sultan-halu': 'Sultan Halu',
  'juragan-mimpi': 'Juragan Mimpi',
  'gudang-angan': 'Gudang Angan',
  'kebun-khayalan': 'Kebun Khayalan',
  'rumah-impian': 'Rumah Impian',
  'gadget-melayang': 'Gadget Melayang',
};

const SHOP_CITIES = {
  'halu-official': 'Jakarta',
  'sabar-jaya': 'Bandung',
  'sultan-halu': 'Surabaya',
  'juragan-mimpi': 'Medan',
  'gudang-angan': 'Semarang',
  'kebun-khayalan': 'Bali',
  'rumah-impian': 'Yogyakarta',
  'gadget-melayang': 'Makassar',
};

const CATEGORY_LABELS = {
  automotive: 'Otomotif',
  beauty: 'Kecantikan',
  electronics: 'Elektronik',
  fashion: 'Fashion',
  gadget: 'Gadget',
  hobby: 'Hobi',
  home: 'Rumah',
  luxury: 'Mewah',
  travel: 'Perjalanan',
  watch: 'Jam Tangan',
};

export function render(params) {
  const productId = params.id;
  const product = getProductById(productId);

  if (!product) {
    const err = emptyState('package', 'Produk tidak ditemukan', '', 'Kembali ke Beranda', '/');
    return createShell(err, 'home');
  }

  const content = document.createElement('div');
  content.className = 'page-enter';

  // Photo credit
  if (product.photo.author) {
    const credit = document.createElement('div');
    credit.style.padding = '0.5rem 1rem';
    credit.style.fontSize = 'var(--text-xs)';
    credit.style.color = 'var(--color-neutral-400)';
    credit.textContent = `Foto: ${product.photo.author}`;
    if (product.photo.license) {
      credit.textContent += `, ${product.photo.license}`;
    }
    content.appendChild(credit);
  }

  // Product photo
  const photoWrap = document.createElement('div');
  photoWrap.style.width = '100%';
  photoWrap.style.aspectRatio = '1';
  photoWrap.style.background = 'var(--color-photo-matte)';
  photoWrap.style.overflow = 'hidden';

  const photo = document.createElement('img');
  photo.src = product.photo.src;
  photo.alt = product.photo.alt || product.name;
  photo.style.width = '100%';
  photo.style.height = '100%';
  photo.style.objectFit = 'cover';
  photoWrap.appendChild(photo);
  content.appendChild(photoWrap);

  // Price range
  const priceSection = document.createElement('div');
  priceSection.style.padding = '0.75rem 1rem';

  let minPrice = product.priceIdr;
  let maxPrice = product.priceIdr;

  if (product.variants && product.variants.length > 0) {
    let additions = [0];
    product.variants.forEach(v => {
      const newAdditions = [];
      v.options.forEach(o => {
        additions.forEach(a => newAdditions.push(a + o.addIdr));
      });
      additions = newAdditions;
    });
    minPrice = product.priceIdr + Math.min(...additions);
    maxPrice = product.priceIdr + Math.max(...additions);
  }

  const priceRange = document.createElement('div');
  if (minPrice !== maxPrice) {
    priceRange.innerHTML = `<span style="font-size:var(--text-sm);color:var(--color-neutral-400);text-decoration:line-through"></span> <span style="font-size:var(--text-xl);font-weight:700;color:var(--color-halu-deep)">${formatIDR(minPrice)} hingga ${formatIDR(maxPrice)}</span>`;
  } else {
    priceRange.innerHTML = `<span style="font-size:var(--text-xl);font-weight:700;color:var(--color-halu-deep)">${formatIDR(product.priceIdr)}</span>`;
  }
  priceSection.appendChild(priceRange);

  // Product name
  const name = document.createElement('h1');
  name.style.fontSize = 'var(--text-base)';
  name.style.fontWeight = '700';
  name.style.marginTop = '0.5rem';
  name.textContent = product.name;
  priceSection.appendChild(name);

  // Rating + sold
  const meta = document.createElement('div');
  meta.style.display = 'flex';
  meta.style.alignItems = 'center';
  meta.style.gap = '0.5rem';
  meta.style.marginTop = '0.25rem';
  meta.style.fontSize = 'var(--text-sm)';

  const starWrap = document.createElement('span');
  starWrap.style.display = 'flex';
  starWrap.style.alignItems = 'center';
  starWrap.style.gap = '0.125rem';
  const starIcon = document.createElement('span');
  starIcon.innerHTML = icons.star;
  starIcon.style.color = 'var(--color-amber-500)';
  starIcon.style.fontSize = '0.875rem';
  starWrap.appendChild(starIcon);
  starWrap.appendChild(document.createTextNode(` ${product.rating.toFixed(1)}`));
  meta.appendChild(starWrap);

  const sold = document.createElement('span');
  sold.style.color = 'var(--color-neutral-400)';
  sold.textContent = `${product.sold} terjual`;
  meta.appendChild(sold);

  // Favorite count
  const favCount = document.createElement('span');
  favCount.style.color = 'var(--color-neutral-400)';
  favCount.textContent = ` · Favorit`;
  meta.appendChild(favCount);

  priceSection.appendChild(meta);
  content.appendChild(priceSection);

  // Voucher section
  const voucher = document.createElement('div');
  voucher.style.padding = '0.75rem 1rem';
  voucher.style.borderTop = '1px solid var(--color-halu-line)';
  voucher.style.borderBottom = '1px solid var(--color-halu-line)';

  const voucherTitle = document.createElement('div');
  voucherTitle.style.fontWeight = '600';
  voucherTitle.style.fontSize = 'var(--text-sm)';
  voucherTitle.style.marginBottom = '0.5rem';
  voucherTitle.textContent = 'Voucher toko';
  voucher.appendChild(voucherTitle);

  const vouchers = [
    { label: 'Diskon Rp50 ribu', desc: '' },
    { label: 'Cashback 100% lega', desc: '' },
  ];
  vouchers.forEach(v => {
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.gap = '0.5rem';
    item.style.padding = '0.375rem 0';
    item.innerHTML = `<span style="color:var(--color-halu);font-size:var(--text-xs)">${icons.zap}</span> <span style="font-size:var(--text-sm)">${v.label}</span>`;
    voucher.appendChild(item);
  });
  content.appendChild(voucher);

  // Shipping
  const shipping = document.createElement('div');
  shipping.style.padding = '0.75rem 1rem';
  shipping.style.borderBottom = '1px solid var(--color-halu-line)';

  const shipTitle = document.createElement('div');
  shipTitle.style.fontWeight = '600';
  shipTitle.style.fontSize = 'var(--text-sm)';
  shipTitle.style.marginBottom = '0.5rem';
  shipTitle.textContent = 'Pengiriman';
  shipping.appendChild(shipTitle);

  const shipInfo = document.createElement('div');
  shipInfo.style.fontSize = 'var(--text-sm)';
  shipInfo.innerHTML = `
    <div style="margin-bottom:0.25rem">Gratis Ongkir Halu · Halu Express</div>
    <div style="color:var(--color-neutral-400);font-size:var(--text-xs)">Estimasi tiba: sekitar semenit. Paketnya kosong.</div>
  `;
  shipping.appendChild(shipInfo);
  content.appendChild(shipping);

  // Warranty
  const warranty = document.createElement('div');
  warranty.style.padding = '0.75rem 1rem';
  warranty.style.borderBottom = '1px solid var(--color-halu-line)';
  warranty.innerHTML = `
    <div style="font-weight:600;font-size:var(--text-sm);margin-bottom:0.25rem">Garansi</div>
    <div style="font-size:var(--text-sm);color:var(--color-neutral-400)">Gak ada yang perlu dikembalikan, karena uangmu gak pernah terpakai.</div>
  `;
  content.appendChild(warranty);

  // Variants
  const variantSelections = {};
  if (product.variants && product.variants.length > 0) {
    const variantsWrap = document.createElement('div');
    variantsWrap.style.padding = '0.75rem 1rem';
    variantsWrap.style.borderBottom = '1px solid var(--color-halu-line)';

    const varTitle = document.createElement('div');
    varTitle.style.fontWeight = '600';
    varTitle.style.fontSize = 'var(--text-sm)';
    varTitle.style.marginBottom = '0.5rem';
    varTitle.textContent = 'Variasi';
    variantsWrap.appendChild(varTitle);

    const selectHint = document.createElement('div');
    selectHint.style.fontSize = 'var(--text-xs)';
    selectHint.style.color = 'var(--color-neutral-400)';
    selectHint.style.marginBottom = '0.5rem';
    selectHint.textContent = 'Pilih variasi';
    variantsWrap.appendChild(selectHint);

    product.variants.forEach((v, vi) => {
      const label = document.createElement('div');
      label.style.fontSize = 'var(--text-xs)';
      label.style.color = 'var(--color-neutral-400)';
      label.style.marginBottom = '0.25rem';
      label.textContent = `${v.options.length} ${v.label.toLowerCase()}`;
      variantsWrap.appendChild(label);

      const optionsWrap = document.createElement('div');
      optionsWrap.style.display = 'flex';
      optionsWrap.style.flexWrap = 'wrap';
      optionsWrap.style.gap = '0.375rem';
      optionsWrap.style.marginBottom = '0.75rem';

      v.options.forEach((opt, oi) => {
        const chip = document.createElement('button');
        chip.style.padding = '0.375rem 0.75rem';
        chip.style.borderRadius = 'var(--radius-lg)';
        chip.style.border = '1px solid var(--color-halu-line)';
        chip.style.fontSize = 'var(--text-xs)';
        chip.style.background = 'var(--color-surface)';
        chip.style.color = 'var(--color-ink)';
        chip.style.transition = 'all var(--dur) var(--ease-out)';
        chip.textContent = opt.name;

        chip.addEventListener('click', () => {
          // Deselect siblings
          optionsWrap.querySelectorAll('button').forEach(b => {
            b.style.background = 'var(--color-surface)';
            b.style.color = 'var(--color-ink)';
            b.style.borderColor = 'var(--color-halu-line)';
          });
          chip.style.background = 'var(--color-halu-soft)';
          chip.style.color = 'var(--color-halu-deep)';
          chip.style.borderColor = 'var(--color-halu)';
          variantSelections[vi] = oi;
        });

        // Auto-select first option
        if (oi === 0) {
          chip.style.background = 'var(--color-halu-soft)';
          chip.style.color = 'var(--color-halu-deep)';
          chip.style.borderColor = 'var(--color-halu)';
          variantSelections[vi] = 0;
        }

        optionsWrap.appendChild(chip);
      });
      variantsWrap.appendChild(optionsWrap);
    });

    content.appendChild(variantsWrap);
  }

  // Shop info
  const shop = document.createElement('div');
  shop.style.padding = '0.75rem 1rem';
  shop.style.borderBottom = '1px solid var(--color-halu-line)';
  shop.style.display = 'flex';
  shop.style.alignItems = 'center';
  shop.style.gap = '0.75rem';

  const shopAvatar = document.createElement('div');
  shopAvatar.style.width = '2.5rem';
  shopAvatar.style.height = '2.5rem';
  shopAvatar.style.borderRadius = '50%';
  shopAvatar.style.background = 'var(--color-halu-soft)';
  shopAvatar.style.display = 'flex';
  shopAvatar.style.alignItems = 'center';
  shopAvatar.style.justifyContent = 'center';
  shopAvatar.style.fontWeight = '700';
  shopAvatar.style.color = 'var(--color-halu-deep)';
  shopAvatar.style.fontSize = 'var(--text-sm)';
  const shopName = SHOP_NAMES[product.shopId] || product.shopId;
  shopAvatar.textContent = shopName.substring(0, 2).toUpperCase();
  shop.appendChild(shopAvatar);

  const shopInfo = document.createElement('div');
  shopInfo.style.flex = '1';
  shopInfo.innerHTML = `
    <div style="font-weight:600;font-size:var(--text-sm)">${shopName}</div>
    <div style="font-size:var(--text-xs);color:var(--color-neutral-400)">Aktif 3 menit lalu · Kota ${SHOP_CITIES[product.shopId] || 'Indonesia'}</div>
  `;
  shop.appendChild(shopInfo);

  const visitShop = document.createElement('button');
  visitShop.style.fontSize = 'var(--text-xs)';
  visitShop.style.color = 'var(--color-halu-dark)';
  visitShop.style.fontWeight = '600';
  visitShop.textContent = 'Kunjungi toko';
  shop.appendChild(visitShop);

  content.appendChild(shop);

  // Specs
  const specs = document.createElement('div');
  specs.style.padding = '0.75rem 1rem';
  specs.style.borderBottom = '1px solid var(--color-halu-line)';
  specs.innerHTML = `
    <div style="font-weight:600;font-size:var(--text-sm);margin-bottom:0.5rem">Spesifikasi produk</div>
    <div style="display:flex;justify-content:space-between;padding:0.25rem 0;font-size:var(--text-sm)">
      <span style="color:var(--color-neutral-400)">Kategori</span>
      <span>${CATEGORY_LABELS[product.category] || product.category}</span>
    </div>
    <div style="display:flex;justify-content:space-between;padding:0.25rem 0;font-size:var(--text-sm)">
      <span style="color:var(--color-neutral-400)">Stok</span>
      <span>Tidak terbatas</span>
    </div>
    <div style="display:flex;justify-content:space-between;padding:0.25rem 0;font-size:var(--text-sm)">
      <span style="color:var(--color-neutral-400)">Dikirim dari</span>
      <span>Kota ${SHOP_CITIES[product.shopId] || 'Indonesia'}</span>
    </div>
  `;
  content.appendChild(specs);

  // Description
  const desc = document.createElement('div');
  desc.style.padding = '0.75rem 1rem';
  desc.style.borderBottom = '1px solid var(--color-halu-line)';
  desc.innerHTML = `
    <div style="font-weight:600;font-size:var(--text-sm);margin-bottom:0.5rem">Deskripsi produk</div>
    <div style="font-size:var(--text-sm);line-height:1.6;color:var(--color-ink)">
      <p style="margin-bottom:0.5rem">${product.blurb || 'Produk halu. Barangnya gak dikirim, uangmu tetap utuh.'}</p>
      <p style="color:var(--color-neutral-400);font-size:var(--text-xs)">Sampai dalam sekitar semenit. Paketnya kosong.</p>
      <p style="color:var(--color-neutral-400);font-size:var(--text-xs)">Dikemas cuma 20 detik.</p>
      <p style="color:var(--color-neutral-400);font-size:var(--text-xs)">Bayar pakai Saldo Halu.</p>
    </div>
  `;
  content.appendChild(desc);

  // Footer
  content.appendChild(createFooter());

  // Action bar (fixed bottom, above nav)
  const actionBar = document.createElement('div');
  actionBar.style.position = 'fixed';
  actionBar.style.bottom = '4rem';
  actionBar.style.left = '50%';
  actionBar.style.transform = 'translateX(-50%)';
  actionBar.style.width = 'var(--container-app)';
  actionBar.style.maxWidth = '100%';
  actionBar.style.background = 'var(--color-surface)';
  actionBar.style.borderTop = '1px solid var(--color-halu-line)';
  actionBar.style.padding = '0.5rem 1rem';
  actionBar.style.display = 'flex';
  actionBar.style.gap = '0.5rem';
  actionBar.style.zIndex = '99';

  // Chat button
  const chatBtn = document.createElement('button');
  chatBtn.style.flex = '0 0 auto';
  chatBtn.style.width = '3rem';
  chatBtn.style.height = '2.75rem';
  chatBtn.style.borderRadius = 'var(--radius-lg)';
  chatBtn.style.background = 'var(--color-halu-soft)';
  chatBtn.style.display = 'flex';
  chatBtn.style.alignItems = 'center';
  chatBtn.style.justifyContent = 'center';
  chatBtn.style.color = 'var(--color-halu-deep)';
  chatBtn.appendChild(icon('chat', 20));
  actionBar.appendChild(chatBtn);

  // Favorite button
  const favBtn = document.createElement('button');
  favBtn.style.flex = '0 0 auto';
  favBtn.style.width = '3rem';
  favBtn.style.height = '2.75rem';
  favBtn.style.borderRadius = 'var(--radius-lg)';
  favBtn.style.background = 'var(--color-halu-soft)';
  favBtn.style.display = 'flex';
  favBtn.style.alignItems = 'center';
  favBtn.style.justifyContent = 'center';
  favBtn.style.color = isFavorite(product.id) ? 'var(--color-rose-500)' : 'var(--color-halu-deep)';
  favBtn.appendChild(icon('heart', 20));
  favBtn.addEventListener('click', () => {
    toggleFavorite(product.id);
    const isFav = isFavorite(product.id);
    favBtn.style.color = isFav ? 'var(--color-rose-500)' : 'var(--color-halu-deep)';
    favBtn.style.animation = isFav ? 'pop 0.3s var(--ease-out)' : '';
  });
  actionBar.appendChild(favBtn);

  // Add to cart
  const cartBtn = document.createElement('button');
  cartBtn.className = 'btn btn-secondary';
  cartBtn.style.flex = '1';
  cartBtn.textContent = 'Masukkan keranjang';
  cartBtn.addEventListener('click', () => {
    addToCart(product.id, variantSelections, 1, product.shopId);
    cartBtn.textContent = ' Ditambahkan!';
    setTimeout(() => { cartBtn.textContent = 'Masukkan keranjang'; }, 1500);
  });
  actionBar.appendChild(cartBtn);

  // Buy now
  const buyBtn = document.createElement('button');
  buyBtn.className = 'btn btn-primary';
  buyBtn.style.flex = '1';
  buyBtn.textContent = 'Beli sekarang';
  buyBtn.addEventListener('click', () => {
    addToCart(product.id, variantSelections, 1, product.shopId);
    navigate('/checkout');
  });
  actionBar.appendChild(buyBtn);

  content.appendChild(actionBar);

  // Spacer for action bar
  const spacer = document.createElement('div');
  spacer.style.height = '4rem';
  content.appendChild(spacer);

  const shell = createShell(content, 'home');

  const cleanup = () => {
    // Clean up any timers/observers
  };

  return { element: shell, cleanup };
}
