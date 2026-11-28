# 🐴 HaluinAja — Belanja halu, dompet aman

> Toko online buat halu. Checkout sepuasnya. Barangnya gak dikirim, uangmu tetap utuh.

[![Deploy](https://img.shields.io/badge/Vercel-live-brightgreen)](https://haluinaja.vercel.app)
[![Tests](https://img.shields.io/badge/tests-100%25%20passed-brightgreen)](https://github.com/el-pablos/haluinaja)
[![License](https://img.shields.io/badge/license-MIT-blue)](https://github.com/el-pablos/haluinaja)
[![Products](https://img.shields.io/badge/products-1500-purple)](https://haluinaja.vercel.app)

**HaluinAja** adalah toko online parodi yang dibuat untuk halu. Kamu bisa melihat-lihat produk, mengisi keranjang, checkout pakai Saldo Halu, dan nungguin pesananmu dikemas sampai "tiba" — semua tanpa uang asli. Barangnya gak dikirim, tapi keinginan belanjamu tersalurkan. Dompet tetap aman, hati juga lega.

🎯 **Live demo:** [https://haluinaja.vercel.app](https://haluinaja.vercel.app)

---

## 📋 Daftar Isi

- [Deskripsi Projek](#-deskripsi-projek)
- [Fitur Utama](#-fitur-utama)
- [Arsitektur Projek](#-arsitektur-projek)
- [Diagram & Flowchart](#-diagram--flowchart)
- [Teknologi yang Dipakai](#-teknologi-yang-dipakai)
- [Struktur Folder](#-struktur-folder)
- [Cara Jalanin](#-cara-jalanin)
- [Screenshot Setiap Halaman](#-screenshot-setiap-halaman)
- [Testing](#-testing)
- [Statistik Repo](#-statistik-repo)
- [Konfigurasi & Deploy](#-konfigurasi--deploy)
- [Catatan](#-catatan)

---

## 📝 Deskripsi Projek

HaluinAja itu toko online tiruan. Idenya simpel: bikin pengalaman belanja online yang berasa beneran — lihat produk, masukin ke keranjang, checkout, bayar pakai saldo, terus tunggu pesanan datang — tapi semua cuma halu. Gak ada uang asli yang keluar. Gak ada barang yang dikirim. Yang ada cuma kepuasan ngecekout tanpa harus nyesel.

Konsep ini terinspirasi dari situs di Korea Selatan yang bikin orang bisa pesan makanan tanpa benar-benar diantar. HaluinAja bawa konsep itu ke konteks belanja online yang udah akrab buat orang Indonesia: marketplace gaya e-commerce dengan produk konyol mulai dari kapsul luar angkasa sampe kapal pesiar.

Setiap checkout jadi satu pesanan per toko. Status pesanan berjalan sendiri dari dikemas sampai selesai dalam sekitar semenit. Kamu bisa pakai tombol Percepat buat majuin status lebih cepat. Kadang penjual halu gak kirim tepat waktu, dan pesanan dibatalkan otolatis sama Saldo Halu dikembalikan. Pesanan yang selesai tetep gak ngirim barang apa-apa, karena emang gak ada barangnya.

Saldo Halu di Dompet Halu itu uang mainan. Isinya gratis, gak terhubung ke bank atau dompet digital mana pun, gak bisa dicairkan atau dipindah. HaluinAja gak akan pernah minta PIN, nomor kartu, atau data rekening.

### Kenapa dibuat?

Buat bantu kamu nahan diri dari belanja berlebihan. Daripada beneran checkout barang yang gak butuh dan nyesel nanti, mending halu aja di sini. Keinginan belanja tersalurkan, dompet tetap tebal.

---

## ✨ Fitur Utama

HaluinAja punya semua fitur yang kamu harap dari toko online beneran, cuma semuanya halu:

### 🏠 Beranda
- Hero carousel produk featured
- Counter total hemat semua pembeli
- Grid produk dengan infinite scroll (1500 produk)
- Strip rekomendasi
- Bottom navigation bar

![Beranda](screenshots/home.png)

### 🔍 Pencarian & Filter
- Search bar buat cari produk
- Filter kategori (10 kategori: Otomotif, Kecantikan, Elektronik, Fashion, Gadget, Hobi, Rumah, Mewah, Travel, Jam Tangan)
- Hasil real-time dari 1500 produk
- Counter jumlah hasil

![Pencarian](screenshots/search.png)

### 📦 Detail Produk
- Foto produk full-size
- Range harga (kalau ada varian)
- Rating dan jumlah terjual
- Voucher toko (diskon Rp50 ribu, cashback 100% lega)
- Info pengiriman (Gratis Ongkir Halu, estimasi semenit)
- Garansi (gak ada yang perlu dikembalikan)
- Pilihan variasi produk
- Info toko dengan avatar dan lokasi
- Spesifikasi produk (kategori, stok, asal)
- Deskripsi produk
- Tombol chat, favorit, masuk keranjang, beli sekarang

![Detail Produk](screenshots/product-detail.png)

### 🛒 Keranjang
- Item dikelompokin per toko
- Kontrol jumlah (tambah/kurang)
- Total per toko dan grand total
- Tombol checkout
- Empty state dengan ajakan belanja

![Keranjang](screenshots/cart.png)

### 💳 Checkout
- Ringkasan item per toko
- Pembayaran pakai Saldo Halu
- Otomatis bikin pesanan per toko
- Saldo terpotong otomatis
- Keranjang dikosongin setelah checkout

![Checkout](screenshots/cart.png)

### 💰 Dompet Halu
- Tampilan saldo
- Tombol isi saldo
- Riwayat transaksi (topup, spend, refund)
- Info keamanan saldo

![Dompet](screenshots/wallet.png)

### 📥 Isi Saldo
- Pilihan nominal (Rp100 ribu sampe Rp10 triliun)
- Input nominal custom
- Konfirmasi total isi saldo
- Saldo langsung bertambah

![Isi Saldo](screenshots/wallet-topup.png)

### ❤️ Favorit
- Simpen produk favorit
- Grid tampilan favorit
- Toggle favorit dari halaman produk
- Empty state dengan ajakan

![Favorit](screenshots/favorites.png)

### 📦 Pesanan
- Tab status: Belum bayar, Dikemas, Dikirim, Selesai, Dibatalkan
- Kartu pesanan dengan item, total, dan status
- Empty state

![Pesanan](screenshots/orders.png)

### 🔔 Notifikasi
- Kategori: Promo halu dan Update pesanan
- Notifikasi default (pesta belanja, voucher ongkir)
- Mark as read

![Notifikasi](screenshots/notifications.png)

### ⚙️ Pengaturan
- Pasang aplikasi (PWA install)
- Tampilan (link ke halaman tema)
- Lab Performa
- Toggle efek suara
- Toggle telepon kurir
- Hapus data belanja
- Link ke Tentang, Syarat, Privasi, Kredit Foto

![Pengaturan](screenshots/settings.png)

### 🎨 Tampilan
- 7 rasa (tema): Taro Halu, Jeruk Keprok, Pandan Srikaya, Es Telang, Buah Naga, Kopi Gula Aren, Es Campur
- Mode terang/gelap
- Pilihan tersimpan di perangkat
- Gak ada ikut sistem — kamu yang memutuskan

![Tampilan](screenshots/appearance.png)

### 👤 Profil
- Tamu Halu (tanpa akun)
- Total hemat
- Jumlah pesanan
- Saldo dompet
- Link ke favorit, pesanan, dompet
- Quick filter pesanan

![Profil](screenshots/profile.png)

### 📄 Halaman Statis
- **Tentang:** Penjelasan projek, kenapa dibuat, browser didukung, peringatan tiruan
- **Privasi:** Kebijakan privasi lengkap
- **Syarat:** Syarat dan ketentuan 8 bagian
- **Kredit Foto:** Daftar kredit foto semua produk

![Tentang](screenshots/about.png)
![Privasi](screenshots/privacy.png)
![Syarat](screenshots/terms.png)
![Kredit Foto](screenshots/photo-credits.png)

---

## 🏗️ Arsitektur Projek

HaluinAja dibangun sebagai Single Page Application (SPA) dengan vanilla JavaScript — gak pakai framework seperti React atau Vue. Semua state disimpan di browser (localStorage), jadi gak ada backend sama sekali. Aplikasi jalan sepenuhnya di sisi klien.

### Komponen Arsitektur

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Klien)                      │
│                                                         │
│  ┌─────────┐   ┌───────────┐   ┌──────────────────┐   │
│  │ Router  │──▶│  Pages    │──▶│   Components     │   │
│  │ (SPA)   │   │ (21 hal)  │   │   (UI kit)       │   │
│  └─────────┘   └───────────┘   └──────────────────┘   │
│       │              │              │                   │
│       │              ▼              │                   │
│       │     ┌──────────────┐       │                   │
│       │     │   Stores     │       │                   │
│       │     │ (7 modul)    │       │                   │
│       │     └──────────────┘       │                   │
│       │              │              │                   │
│       │              ▼              │                   │
│       │     ┌──────────────┐       │                   │
│       │     │  Utilities   │       │                   │
│       │     │ (format,     │       │                   │
│       │     │  theme)      │       │                   │
│       │     └──────────────┘       │                   │
│       │                              │                   │
│       ▼                              ▼                   │
│  ┌──────────────────────────────────────┐               │
│  │         localStorage (Browser)        │               │
│  │  ┌────────┐ ┌────────┐ ┌──────────┐  │               │
│  │  │ Cart   │ │ Wallet │ │ Favorites│  │               │
│  │  │ Orders │ │ Settings│ │ Notifs  │  │               │
│  │  └────────┘ └────────┘ └──────────┘  │               │
│  └──────────────────────────────────────┘               │
│                                                         │
│  ┌──────────────────────────────────────┐               │
│  │     Service Worker (PWA / Offline)   │               │
│  └──────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  Vercel (Hosting)                        │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌─────────────────────┐   │
│  │ index.html│  │ /assets/ │  │ /data/catalogue.json│   │
│  │ (SPA)     │  │ (JS/CSS) │  │ (1500 produk)       │   │
│  └──────────┘  └──────────┘  └─────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Photo Proxy: /photos/ → photos.tokohalu.id     │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action          Store Update          UI Re-render
─────────────        ─────────────         ────────────
Klik "Beli"     ──▶  addToCart()     ──▶  Badge update
Klik "Checkout" ──▶  spend() + createOrder() ──▶  Navigate /pesanan
Klik "Isi"      ──▶  topUp()         ──▶  Balance update
Klik "Favorit"  ──▶  toggleFavorite()──▶  Heart color change
Klik "Percepat" ──▶  advanceStatus() ──▶  Status badge update
Klik "Tema"     ──▶  setTheme()      ──▶  CSS variables swap
```

### State Management

Setiap store pakai pattern yang sama:
1. Baca dari localStorage dengan defensive parsing
2. Modifikasi state di memori
3. Tulis balik ke localStorage
4. Dispatch CustomEvent buat notifikasi UI

---

## 📊 Diagram & Flowchart

### ERD (Entity Relationship)

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Product    │     │    Cart      │     │   Order      │
│─────────────│     │──────────────│     │──────────────│
│ id (PK)     │◀────│ productId(FK)│     │ id (PK)      │
│ name        │     │ shopId       │     │ shopId       │
│ shopId (FK) │     │ quantity     │     │ items[]      │
│ category    │     │ variantSel   │     │ total        │
│ priceIdr    │     │ id (PK)      │     │ status       │
│ sold        │     └──────────────┘     │ paid         │
│ rating      │                          │ createdAt    │
│ photo{}     │     ┌──────────────┐     └──────────────┘
│ variants[]  │     │  Favorite    │
│ blurb       │     │──────────────│          ┌──────────────┐
└─────────────┘     │ productId(FK)│          │   Wallet     │
      │             │ id (PK)      │          │──────────────│
      │             └──────────────┘          │ balance      │
      │                                         │ transactions │
      ▼              ┌──────────────┐          └──────────────┘
┌─────────────┐      │  Setting     │
│    Shop     │      │──────────────│          ┌──────────────┐
│─────────────│      │ soundEffects │          │ Notification │
│ id (PK)     │      │ courierCall  │          │──────────────│
│ name        │      │ theme        │          │ title        │
│ city        │      │ darkMode     │          │ body         │
└─────────────┘      └──────────────┘          │ category     │
                                                │ read         │
                                                └──────────────┘
```

### Flowchart: Checkout Flow

```
    ┌─────────┐
    │ Keranjang│
    │ (items)  │
    └────┬─────┘
         │
         ▼
    ┌─────────┐     Saldo      ┌──────────┐
    │Checkout │─── cukup? ───▶│  Pay     │
    │         │                │ (spend)  │
    └────┬────┘                └────┬─────┘
         │                          │
         │ Tidak                    │
         ▼                          ▼
    ┌──────────┐              ┌───────────┐
    │ Top Up   │              │Create     │
    │ Saldo    │              │Order/shop │
    └──────────┘              └─────┬─────┘
                                    │
                                    ▼
                              ┌───────────┐
                              │ Clear     │
                              │ Cart      │
                              └─────┬─────┘
                                    │
                                    ▼
                              ┌───────────┐
                              │ Navigate  │
                              │ /pesanan  │
                              └───────────┘
```

### Flowchart: Order Status

```
    ┌────────┐     ┌────────┐     ┌────────┐     ┌────────┐
    │ Unpaid │──▶│ Packed │──▶│ Shipped│──▶│Arrived │
    └────────┘     └────────┘     └────────┘     └────────┘
         │              │              │
         │              │              │
         ▼              ▼              ▼
    ┌──────────┐  ┌──────────┐  ┌──────────┐
    │Cancelled │  │Cancelled │  │Cancelled │
    └──────────┘  └──────────┘  └──────────┘
         │              │              │
         └──────────────┴──────────────┘
                        │
                        ▼
                  ┌───────────┐
                  │ Refund    │
                  │ Saldo     │
                  └───────────┘
```

---

## 🛠️ Teknologi yang Dipakai

| Teknologi | Fungsi | Versi |
|-----------|--------|-------|
| Vanilla JavaScript | Logika aplikasi (ES modules) | ES2020+ |
| Vite | Build tool & dev server | 5.4 |
| CSS3 | Styling (custom properties, grid, flexbox) | - |
| localStorage | State persistence | Browser API |
| Service Worker | Offline support (PWA) | - |
| Vercel | Hosting & deployment | - |
| History API | SPA routing | Browser API |
| IntersectionObserver | Infinite scroll | Browser API |

**Gak pakai framework, gak pakai backend, gak pakai database.** Semua jalan di browser.

---

## 📁 Struktur Folder

```
haluinaja/
├── index.html              # Entry point HTML
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite build config
├── vercel.json             # Vercel deployment config (SPA rewrite + photo proxy)
├── .gitignore              # Git ignore rules
│
├── public/
│   ├── data/
│   │   └── catalogue.json  # 1500 produk (1.7MB)
│   ├── icons/
│   │   └── favicon.svg     # App icon
│   ├── manifest.json       # PWA manifest
│   └── sw.js               # Service worker
│
├── src/
│   ├── main.js             # App entry, route registration
│   ├── router.js           # SPA router (History API)
│   │
│   ├── components/
│   │   └── ui.js           # Shared UI components (shell, header, nav, cards)
│   │
│   ├── pages/              # 21 page modules
│   │   ├── Home.js         # Beranda (carousel, grid, recommendations)
│   │   ├── Search.js       # Pencarian + filter kategori
│   │   ├── ProductDetail.js# Detail produk + varian + beli
│   │   ├── Cart.js         # Keranjang per toko
│   │   ├── Checkout.js     # Checkout + pembayaran
│   │   ├── Wallet.js       # Dompet Halu
│   │   ├── WalletTopup.js  # Isi saldo
│   │   ├── Favorites.js    # Favorit
│   │   ├── Orders.js       # Pesanan + tab status
│   │   ├── Notifications.js# Notifikasi
│   │   ├── Settings.js     # Pengaturan
│   │   ├── Appearance.js   # 7 tema + dark mode
│   │   ├── About.js        # Tentang
│   │   ├── Privacy.js      # Privasi
│   │   ├── Terms.js        # Syarat
│   │   ├── PhotoCredits.js # Kredit foto
│   │   ├── Profile.js      # Profil (Tamu Halu)
│   │   ├── Login.js        # Login (ditutup)
│   │   ├── Register.js     # Daftar (ditutup)
│   │   ├── RequestProduct.js     # Request produk (tutup)
│   │   └── RequestProductMine.js # Request saya
│   │
│   ├── store/              # 7 store modules (localStorage)
│   │   ├── cart.js         # Keranjang
│   │   ├── wallet.js       # Dompet & transaksi
│   │   ├── favorites.js    # Favorit
│   │   ├── orders.js       # Pesanan & status
│   │   ├── notifications.js# Notifikasi
│   │   ├── settings.js     # Pengaturan
│   │   └── catalogue.js    # Data produk (loader + query)
│   │
│   ├── utils/              # Utility modules
│   │   ├── format.js       # formatIDR, formatCompact, dll
│   │   └── theme.js        # 7 tema, dark mode, persistence
│   │
│   └── styles/
│       └── global.css      # Design system lengkap (24KB)
│
├── tests/
│   └── run-tests.js        # 119 unit tests
│
└── screenshots/            # 16 screenshot README
    ├── home.png
    ├── search.png
    ├── product-detail.png
    ├── cart.png
    ├── checkout.png
    ├── wallet.png
    ├── wallet-topup.png
    ├── favorites.png
    ├── orders.png
    ├── notifications.png
    ├── settings.png
    ├── appearance.png
    ├── about.png
    ├── privacy.png
    ├── terms.png
    └── profile.png
```

---

## 🚀 Cara Jalanin

### Prasyarat

- Node.js 18 atau lebih baru
- npm atau yarn

### Install & Dev

```bash
# Clone repo
git clone https://github.com/el-pablos/haluinaja.git
cd haluinaja

# Install dependencies
npm install

# Jalanin dev server
npm run dev

# Buka http://localhost:3000
```

### Build & Preview

```bash
# Build untuk production
npm run build

# Preview hasil build
npm run preview
```

### Run Tests

```bash
# Jalanin semua unit tests
npm test
```

### Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

---

## 🧪 Testing

HaluinAja punya 119 unit test yang cover semua store dan utility modules. Test jalan di Node.js dengan mock localStorage.

### Hasil Test

```
============================================================
📊 HALUINAJA TEST SUMMARY
============================================================
  ✓ Passed:  119
  ✗ Failed:  0
  Total:     119
  Rate:      100%
============================================================
```

### Yang Di-test

| Modul | Test Count | Coverage |
|-------|-----------|----------|
| format.js | 12 | formatIDR, formatIDRPlain, formatCompact, formatNumber |
| theme.js | 15 | 7 tema, dark mode, getAppearance, persistence |
| cart.js | 14 | add, remove, update, clear, groupByShop, count |
| wallet.js | 12 | balance, topUp, spend, refund, transactions |
| favorites.js | 9 | toggle, list, getFavoriteIds |
| orders.js | 12 | create, advanceStatus, cancel, filter |
| notifications.js | 6 | defaults, add, markRead |
| settings.js | 6 | defaults, update, themes |
| catalogue.js | 18 | load, product structure, get by id, categories, search, shops |
| router.js | 5 | exports check |

---

## 📈 Statistik Repo

| Metric | Value |
|--------|-------|
| Source lines | ~6,800 |
| Source files | 34 |
| Total project files | 45+ |
| Product count | 1,500 |
| Categories | 10 |
| Shops | 8 |
| Pages/Routes | 21 |
| Store modules | 7 |
| Themes | 7 |
| Unit tests | 119 |
| Test pass rate | 100% |
| Catalogue size | 1.7 MB |
| Screenshots | 16 |
| Build size (gzip) | ~30 KB JS + 5 KB CSS |

---

## ⚙️ Konfigurasi & Deploy

### Vercel Config (`vercel.json`)

```json
{
  "rewrites": [
    { "source": "/photos/:path*", "destination": "https://photos.tokohalu.id/:path*" },
    { "source": "/((?!assets/|data/|photos/|icons/|...).*)", "destination": "/index.html" }
  ]
}
```

- **SPA rewrite:** Semua route yang bukan file statis di-redirect ke `index.html`
- **Photo proxy:** `/photos/*` di-proxy ke CDN foto asli
- **Cache headers:** Assets dan data di-cache dengan durasi berbeda

### PWA Config

- **manifest.json:** Nama app, icon, theme color
- **sw.js:** Service worker buat offline support
- **Installable:** Bisa di-install sebagai app di HP/desktop

### Vite Config

- **Code splitting:** Checkout dan Wallet di-split jadi chunk terpisah
- **Asset hashing:** File output di-hash buat cache busting
- **Source maps:** Off di production

---

## 🎨 Design System

HaluinAja punya 7 tema warna yang bisa diganti-ganti:

| Tema | Warna Utama | Vibe |
|------|-------------|------|
| 🟣 Taro Halu | `#8a55d6` | Ungu manis seperti bubble tea taro |
| 🟠 Jeruk Keprok | `#ef6c00` | Oranye segar, suasana flash sale |
| 🟢 Pandan Srikaya | `#1f9465` | Hijau pandan, wangi kue basah |
| 🔵 Es Telang | `#1a7aa8` | Biru sejuk seperti es bunga telang |
| 🟣 Buah Naga | `#a31693` | Magenta cerah, manisnya pas |
| 🟤 Kopi Gula Aren | `#b06a12` | Karamel gula aren di atas kopi susu |
| 🔴 Es Campur | `#b52d4a` | Merah sirup, warnanya ramai |

Setiap tema punya variant light dan dark mode. CSS custom properties (`--color-halu`, `--color-halu-deep`, dll) di-swap berdasarkan `data-theme` dan `data-mode` attribute di `<html>`.

---

## 📝 Catatan

- HaluinAja **tidak berafiliasi** dengan marketplace atau merek mana pun
- Semua produk, harga, toko, dan ulasan adalah **khayalan**
- Foto produk dari Wikimedia Commons dengan lisensi bebas
- Tidak ada transaksi nyata, tidak ada uang asli, tidak ada pengiriman
- Semua data tersimpan di browser perangkat kamu
- HaluinAja gak akan pernah minta data pribadi, kartu kredit, atau rekening

---

## 📄 License

MIT — bebas pakai, bebas halu.

---

<div align="center">

**🐴 HaluinAja · Belanja halu, dompet aman**

[Live](https://haluinaja.vercel.app) · [GitHub](https://github.com/el-pablos/haluinaja)

</div>
