# QA redesign — 12–13 Desember 2026

## Lingkungan

Branch lokal `feat/attention-full-redesign`. Build production lokal dengan `npm run build`, dijalankan di `http://127.0.0.1:3208`. Tidak ada push, deploy, migration, maupun transaksi sintetis pada database produksi. Instance lokal tidak dikonfigurasi untuk Supabase; hasil pengujian data toko dan login dibatasi pada empty/unconfigured state.

## Pemeriksaan yang lolos

- Build Next.js 16.5.0, termasuk TypeScript dan seluruh route, berhasil.
- `node scripts/qa-visual.mjs`: `/`, `/kumpulkan-karya`, `/store`, `/store/cart`, `/store/checkout`, `/store/orders`, dan `/admin/login` pada **320, 360, 390, 600, 768, 1024, dan 1440px**. Seluruh 49 kombinasi HTTP 200, tidak overflow horizontal, memiliki satu judul utama, dan gambar beratribut `alt`. Link yang membuka tab baru memakai `noopener`.
- `/admin`, `/admin/orders`, `/admin/produk`, `/admin/produk/baru`, dan `/admin/kategori` tanpa sesi dialihkan ke `/admin/login`.
- Seluruh tautan tiket yang diperiksa memakai `https://floevent.id/tanangodinkk/attention-90/tickets`.
- Lima kategori mempunyai Google Form `https://forms.gle/Hb7XKNmTve9KYnbr9`; halaman panduan PDF masing-masing 11, 37, 42, 21, 28. PDF tersedia (HTTP 200).
- Menu HP terbuka lewat tombol dan tertutup dengan Escape; FAQ dapat dibuka.
- Emulasi `prefers-reduced-motion: reduce` menonaktifkan animasi maskot (durasi computed `0.00001s`).
- Tangkapan baseline production, empat referensi Stitch, serta hasil beranda/karya/store/admin-login disimpan di `visual-review/`. Setelah melihat render 320/390/1440px, perbaikan diterapkan untuk overflow header dan tumpukan maskot karya HP.

## Perbandingan visual

| Area | Referensi Stitch | Implementasi |
| --- | --- | --- |
| Hero beranda | Latar navy dan portal, logo, tagline, CTA | Komposisi asimetris, maskot dan portal resmi, jalur tiket/karya plus toko |
| Mobile beranda | Logo, portal, tagline, informasi, CTA | Urutan terjaga; pada 320px tautan karya berada dalam viewport 844px |
| Halaman karya | Status tertutup, tiga langkah, lima kategori | Informasi asli, PDF, PJ, tenggat, dan form tetap mudah dipindai |
| Operasional | Tidak ada layar final toko/admin | Toko terang dengan hero festival; admin berupa workspace bersih |

HTML Stitch lokal dapat dirender, tetapi beberapa gambar eksternalnya tidak tersedia. Proyek Stitch online tidak menampilkan isi di browser anonim. Karena itu, perbandingan dilakukan pada struktur dan tata letak HTML lokal, bukan pemeriksaan pixel-perfect terhadap gambar yang hilang.

## Belum tervalidasi

- Login panitia, dashboard terautentikasi, CRUD kategori/produk, dan persetujuan pembayaran memerlukan akun uji admin.
- Foto katalog, tambah keranjang produk nyata, checkout, bukti bayar, stok, status pesanan, webhook, dan transaksi memerlukan database uji terisolasi.
- Belum menjalankan audit otomatis WCAG/axe, pengujian screen reader manual, atau pengukuran performa produksi. Pemeriksaan semantik dan keyboard terbatas pada menu, FAQ, link, dan status publik.
- Tidak ada perubahan pada server actions, RLS, skema Supabase, atau pemrosesan pembayaran; keamanan perilaku lama belum diuji ulang menggunakan data transaksi.

## Revisi dark-first untuk review

Landing page kembali memakai navy utama, rangkaian navy tanpa pastel, showcase merchandise navy, dan FAQ malam. Lima kartu kompetisi tetap utuh. Tiket kuning mempertahankan perforasi; proporsi dan ilustrasi stub diperbaiki.

Screenshot **skala normal**: `visual-review/dark-review-desktop-1440.png` dan `visual-review/dark-review-mobile-390.png`. Tangkapan halaman penuh dan detail tiket/merch tersedia dengan awalan `dark-review-`. Foto `after-*.png` menyimpan keadaan sebelum revisi ini.

Polishing berikutnya mempertahankan komposisi dan lima kartu kompetisi. Motif `public/attention-motif.png` dipotong dari area ornamen bunga pada aset resmi `stitch-reference/06-logo-latar.png`, lalu dipakai tipis di background. Transisi bab memakai lengkung pendek; tiket mendapat tekstur cetak, bingkai dalam, dan watermark simbol resmi. Pratinjau terbaru menggunakan awalan `visual-review/polish-`.

Rangkaian Acara kemudian dirancang ulang sebagai Creative Journey, terbatas pada section tersebut. Nomor 01–03, urutan konten, navy, dan tenggat 18 Desember 2026 dipertahankan. Status tahapan masih kosong dalam data resmi; desain tidak menyatakan Pengumpulan Karya sedang berlangsung. Jalur SVG tampil statis sebagai fallback, dianimasikan pada browser yang mendukung scroll timeline, dan berhenti saat pengguna meminta reduced motion. Screenshot section terbaru memakai nama `visual-review/journey-desktop-1440.png` dan `visual-review/journey-mobile-390.png`.

Perbaikan mobile bagian Tentang: caption absolut “Dari ide, jadi cerita.” dan garis pink sebelumnya terlalu dekat dengan ilustrasi serta judul. Pada lebar maksimal 599px caption sekarang mengikuti alur dokumen; tinggi maskot dibatasi agar tidak menyentuh caption. Desktop tidak berubah. Playwright emulasi Pixel 10 Android (touch) memeriksa 320, 360, 375, 390, 412, dan 430px: tidak ada tumpang tindih caption dengan maskot/garis/judul dan tidak ada overflow horizontal. Pemeriksaan pasangan konten di Rangkaian, Kompetisi, Tiket, Merchandise, dan FAQ juga lolos. Foto `visual-review/about-after-android-*.png` dan `visual-review/about-after-desktop-1440.png` tersedia untuk review.

## Jalankan lagi

Setelah `npm ci` dan `npm run build`, jalankan server lokal (`npm run start -- -p 3208`) dan `node scripts/qa-visual.mjs`. Jalankan seluruh alur data hanya dengan lingkungan uji terpisah. Jangan aktifkan `ATTENTION_ORDERS_ENABLED` pada production untuk QA.
