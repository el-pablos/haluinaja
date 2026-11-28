/**
 * HaluinAja — About Page (/tentang)
 * Full about text in Indonesian casual.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  // Hero
  const hero = document.createElement('div');
  hero.style.textAlign = 'center';
  hero.style.padding = '2rem 1rem 1rem';
  const logo = document.createElement('div');
  logo.style.fontSize = '3rem';
  logo.textContent = '🐴';
  hero.appendChild(logo);
  const name = document.createElement('h1');
  name.style.fontSize = 'var(--text-2xl)';
  name.style.fontWeight = 'var(--fw-black)';
  name.style.color = 'var(--color-halu-deep)';
  name.style.marginTop = '0.5rem';
  name.textContent = 'HaluinAja';
  hero.appendChild(name);
  const tag = document.createElement('p');
  tag.style.color = 'var(--color-neutral-400)';
  tag.style.marginTop = '0.25rem';
  tag.textContent = 'Toko online buat halu. Belanja sepuasnya, barangnya gak dikirim, uangmu tetap utuh.';
  hero.appendChild(tag);
  content.appendChild(hero);

  content.appendChild(section('Tokonya halu, rasa leganya nyata',
    'HaluinAja adalah toko untuk halu. Di sini kamu bisa "belanja" barang mewah, kendaraan, sampai tiket luar angkasa — tanpa keluar uang sepeser pun. Semua transaksi pakai Saldo Halu yang isinya gratis. Kamu checkout, penjual "mengemas", pesanan "dikirim", dan uang aslimu tetap utuh. Rasa lega habas belanja besar itu nyata, tapi rekeningmu gak ikut kosong.'));

  content.appendChild(section('Kenapa dibuat',
    'HaluinAja dibuat karena kadang kita cuma mau rasanya belanja, tanpa pusing mikirin budget. Stres lihat harga? Di sini harganya boleh berapa saja — kamu tetap bisa "beli". Pengen punya mobil mewah atau jam tangan koleksi? Di HaluinAja semuanya "terjangkau". Ini bukan penipuan, karena kami jujur dari awal: cuma buat halu. Tidak ada barang yang dikirim, tidak ada uang yang dipungut.'));

  content.appendChild(section('Browser yang didukung',
    'HaluinAja jalan di browser modern: Chrome, Edge, Firefox, Safari, dan browser berbasis Chromium lainnya. Kami pakai teknologi web standar, jadi gak perlu aplikasi terpisah. Bisa dipasang ke layar utama sebagai aplikasi web (PWA) — gratis, tanpa toko aplikasi.'));

  content.appendChild(section('Hati-hati dengan tiruan',
    'HaluinAja cuma ada di alamat resminya. Kalau ada situs atau aplikasi lain yang bilang dirinya HaluinAja, minta kamu bayar, transfer, atau kasih data bank — itu bukan kami. HaluinAja tidak pernah minta pembayaran sungguhan, tidak pernah minta data kartu atau rekening. Uang aslimu tetap utuh, dan kami mau tetap begitu.'));

  content.appendChild(section('Gak berafiliasi',
    'HaluinAja tidak berafiliasi dengan marketplace atau merek mana pun. Nama produk, merek, dan gambar yang muncul cuma buat parodi dan hiburan. Penjual di sini (Halu Official, Gudang Angan, Juragan Mimpi, dan kawan-kawan) juga fiktif. Semua "transaksi" cuma simulasi di perangkatmu sendiri.'));

  content.appendChild(createFooter());
  return createShell(content, 'about');
}

function section(title, body) {
  const sec = document.createElement('div');
  sec.className = 'card';
  const h = document.createElement('h2');
  h.style.fontSize = 'var(--text-base)';
  h.style.fontWeight = 'var(--fw-bold)';
  h.style.color = 'var(--color-halu-deep)';
  h.style.marginBottom = '0.5rem';
  h.textContent = title;
  sec.appendChild(h);
  const p = document.createElement('p');
  p.style.fontSize = 'var(--text-sm)';
  p.style.lineHeight = '1.625';
  p.style.color = 'var(--color-ink)';
  p.textContent = body;
  sec.appendChild(p);
  return sec;
}
