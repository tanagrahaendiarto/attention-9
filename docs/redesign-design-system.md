# Sistem visual Attention 9.0 — redesign

## Keputusan

Empat layar final Stitch menentukan struktur beranda dan karya: identitas dan portal pada pembuka, halaman karya bertahap, lima kategori jelas. Revisi review mengembalikan landing page ke **dark-first** seperti website awal: navy utama, surface malam dan panel, lima kartu kompetisi berwarna, serta tiket kuning. Aset logo, maskot, dan api berasal dari `stitch-reference/`. Toko operasional dan admin tetap mengutamakan tugasnya.

## Warna dan permukaan

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--navy` | `#0b1228` | Background utama landing, portal, kompetisi, merchandise, footer |
| `--night` | `#111a38` | Rangkaian, tiket, FAQ, hero karya dan toko |
| `--panel` | `#162247` | Rangkaian dan showcase merchandise |
| `--paper` | `#fffbf2` | Latar baca dan katalog |
| `--ink` | `#141b31` | Judul dan teks di kertas |
| `--pink` | `#ec369a` | Penanda kompetisi |
| `--cyan` | `#07c0e6` | Tautan dan penanda kategori |
| `--green` | `#5be550` | Penanda kategori |
| `--yellow` | `#feb916` | CTA tiket, cahaya, penanda kategori |
| `--purple` | `#9253c1` | Penanda kategori |

Permukaan tambahan: kartu cerita lokal `#fffbf2`, tiket `#feb916`, workspace panitia `#f4f5f3`. Seluruh section landing selain tiket dan kartu cerita tetap navy atau surface navy. Lima warna cerah tidak dipakai sebagai warna teks isi pada latar terang. Tautan pada background gelap memakai cyan terang.

## Tipografi dan ukuran

Boogaloo untuk heading dan suara festival; Capriola untuk bacaan, navigasi, form, dan tombol. Font tersedia lokal melalui `next/font/local`; aset logo resmi tetap gambar. Ukuran heading utama fluid dengan `clamp` maksimum 6rem. Lebar bacaan dibatasi pada sekitar 55–67ch di area panjang. Angka tahap adalah nomor urut sungguhan, bukan dekorasi yang menyiratkan data palsu.

## Tata letak dan komponen

- `--shell: 1240px`, `--gutter: clamp(20px, 4.2vw, 60px)`, `--chapter: clamp(66px, 9vw, 132px)`.
- Navigasi utama sticky beralih ke menu `<details>` di bawah 1200px; tombol tiket dan keranjang tetap terlihat pada HP kecuali keranjang dipindahkan ke halaman toko di 320–350px.
- Pembuka beranda: logo, portal dengan maskot asli, tagline resmi, informasi yang belum dikonfirmasi, tiket Floevent, toko, dan tautan karya.
- Kartu cerita di atas navy: maskot utama dan kisah singkat. Rangkaian memakai tiga nomor besar dalam lintasan editorial zig-zag pada desktop dan garis vertikal pada mobile, tanpa pastel. Lima bidang pamer kompetisi dipertahankan.
- Tiket berbentuk potongan fisik dengan tombol tunggal yang membuka Floevent. Harga, lokasi, dan tanggal tidak dibuat-buat.
- Kategori karya memiliki tenggat, PJ, halaman PDF, dan tautan Google Form. Link formulir memiliki konteks nama kategori untuk pembaca layar.
- Showcase merchandise dan FAQ kembali ke dark navy; empty state katalog dibuat kecil. Operasional toko/admin tetap memakai kontrol terang, tinggi minimal 44px, dan navigasi samping panitia pada desktop.
- Fokus keyboard memakai outline 3px. Animasi portal dan hover dimatikan ketika `prefers-reduced-motion: reduce`.

## Status antarmuka

Tiket dan karya tetap tautan eksternal berlabel. Produk tanpa katalog menampilkan empty state, bukan barang atau harga rekaan. Keranjang kosong mengarahkan kembali ke toko. Checkout yang belum diaktifkan menjelaskan status; autentikasi admin yang belum dikonfigurasi tidak menampilkan form palsu.

## Implementasi

`src/app/globals.css` tetap sebagai dasar komponen lama. `src/app/redesign.css` memuat sistem publik dan responsivitas; `src/app/operations.css` mengatur toko/admin. Token global berada di `:root` dalam `redesign.css`. Saat migrasi berikutnya, konsolidasi aturan lama baru dilakukan setelah audit seluruh state dan route selesai.
