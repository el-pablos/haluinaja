/**
 * HaluinAja — Terms Page (/syarat)
 * Full terms in Indonesian casual.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  const head = document.createElement('div');
  head.className = 'section-header';
  head.innerHTML = '<div class="section-title">Syarat dan Ketentuan</div>';
  content.appendChild(head);

  content.appendChild(section('Layanan',
    'HaluinAja adalah layanan hiburan berupa toko online parodi. Semua aktivitas di sini — belanja, checkout, pesanan, Saldo Halu — cuma simulasi di perangkatmu. Dengan memakai HaluinAja, kamu setuju bahwa ini bukan toko sungguhan dan bukan transaksi nyata.'));

  content.appendChild(section('Tidak ada transaksi',
    'Tidak ada transaksi sungguhan di HaluinAja. Tidak ada pembayaran, tidak ada penagihan, tidak ada uang yang masuk atau keluar. "Pembelian" di sini tidak menghasilkan barang, jasa, atau kewajiban apa pun. Uang aslimu tetap utuh, karena memang tidak ada uang yang disentuh.'));

  content.appendChild(section('Saldo Halu',
    'Saldo Halu adalah mata uang simulasi di dalam aplikasi. Isi saldonya gratis dan bisa dilakukan berulang-ulang tanpa batas. Saldo Halu tidak punya nilai tukar, tidak terhubung ke bank atau dompet digital mana pun, dan tidak bisa dicairkan atau dipindahtangankan. Saldo cuma buat "belanja" di HaluinAja.'));

  content.appendChild(section('Konten',
    'Nama produk, merek, toko, dan gambar di HaluinAja cuma buat parodi dan hiburan. HaluinAja tidak berafiliasi dengan marketplace atau merek mana pun. Foto diambil dari sumber terbuka dengan lisensi masing-masing; kredit foto tersedia di halaman tersendiri.'));

  content.appendChild(section('Penggunaan yang wajar',
    'Pakai HaluinAja sewajarnya buat hiburan. Jangan dipakai untuk menipu orang, mengaku ini toko sungguhan, atau menjual "Saldo Halu" ke orang lain. HaluinAja dibuat agar jujur: cuma buat halu, dan itu harus tetap jelas buat siapa pun yang memakainya.'));

  content.appendChild(section('Request Produk',
    'Fitur Request Produk sedang ditutup. Saat ini kamu tidak bisa mengirim permintaan produk baru. Fitur ini mungkin dibuka lagi nanti, tapi untuk sekarang toko berjalan tanpa request.'));

  content.appendChild(section('Laporan dan penghapusan',
    'Kalau ada konten yang menurutmu perlu dilaporkan atau dihapus (misalnya masalah lisensi foto), hubungi melalui halaman kebijakan privasi. Untuk menghapus datamu sendiri, buka Pengaturan → Hapus data belanja. Semua data lokal akan terhapus dari perangkatmu.'));

  content.appendChild(section('Tanpa jaminan',
    'HaluinAja disediakan apa adanya, tanpa jaminan apa pun. Kami tidak menjamin layanan selalu tersedia atau bebas cacat. Karena tidak ada transaksi nyata, tidak ada kerugian finansial yang mungkin terjadi. Pokoknya: cuma buat halu, dan uang aslimu tetap utuh.'));

  content.appendChild(createFooter());
  return createShell(content, 'terms');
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
