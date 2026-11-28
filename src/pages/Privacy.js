/**
 * HaluinAja — Privacy Page (/privasi)
 * Full privacy policy in Indonesian casual.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const head = document.createElement('div');
  head.className = 'section-header';
  head.innerHTML = '<div class="section-title">Kebijakan Privasi</div>';
  content.appendChild(head);

  content.appendChild(section('Data tersimpan di perangkatmu',
    'HaluinAja menyimpan semua datamu di perangkatmu sendiri (localStorage browser), bukan di server. Keranjang, pesanan, Saldo Halu, favorit, dan pengaturan tampilan semuanya tersimpan lokal. Kalau kamu hapus data browser atau bersihkan data belanja lewat Pengaturan, datamu hilang dari perangkat ini.'));

  content.appendChild(section('Tidak ada server',
    'HaluinAja tidak punya server yang menyimpan datamu. Kami tidak mengumpulkan, menyimpan, atau memproses data pribadi di mana pun di luar perangkatmu. Tidak ada akun, tidak ada login, tidak ada database di belakang layar.'));

  content.appendChild(section('Penggunaan localStorage',
    'HaluinAja memakai localStorage browser untuk: keranjang belanja dan jumlah item, daftar pesanan dan statusnya, Saldo Halu beserta riwayat transaksi, produk favorit, serta pengaturan (tema, mode terang/gelap, dan toggle efek). Semua data ini cuma bisa diakses dari browser dan perangkat yang sama. Gak ada data yang dikirim ke pihak ketiga.'));

  content.appendChild(section('Tanpa pelacakan',
    'HaluinAja tidak memakai pelacak (tracker), tidak pasang iklan pihak ketiga, dan tidak kirim data analitik. Yang kamu lakukan di HaluinAja cuma kamu dan perangkatmu yang tahu.'));

  content.appendChild(section('Foto dan kredit',
    'Foto produk diambil dari sumber terbuka dengan lisensi masing-masing (lihat halaman Kredit Foto). Kami tidak mengklaim kepemilikan foto tersebut. Lisensi asli tetap berlaku sesuai sumbernya.'));

  content.appendChild(section('Hapus data',
    'Kapan saja kamu bisa menghapus semua data HaluinAja lewat Pengaturan → Hapus data belanja. Ini menghapus keranjang, pesanan, saldo, favorit, dan pengaturan dari perangkatmu. Uang aslimu tetap utuh — karena memang gak pernah ada uang asli yang tersimpan.'));

  content.appendChild(section('Perubahan kebijakan',
    'Kebijakan ini sederhana dan gak akan banyak berubah karena memang hampir tidak ada data yang kami simpan. Kalau ada perubahan, akan ditulis di halaman ini.'));

  content.appendChild(createFooter());
  return createShell(content, 'privacy');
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
  p.textContent = body;
  sec.appendChild(p);
  return sec;
}
