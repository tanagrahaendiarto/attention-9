---
name: Attention 9.0
description: Mekarkeun Jiwa Ngasah Karya
colors:
  portal-navy: "#0b1228"
  night-blue: "#111a38"
  panel-blue: "#162247"
  story-paper: "#fffbf2"
  story-ink: "#141b31"
  warm-white: "#f8f4ea"
  attention-pink: "#ec369a"
  attention-cyan: "#07c0e6"
  attention-green: "#5be550"
  attention-yellow: "#feb916"
  attention-purple: "#9253c1"
  action-teal: "#006f88"
typography:
  display:
    fontFamily: "Boogaloo, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.05
  body:
    fontFamily: "Capriola, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  control: "12px"
  panel: "24px"
spacing:
  one: "8px"
  two: "16px"
  three: "24px"
  four: "32px"
  five: "48px"
components:
  button-ticket:
    backgroundColor: "{colors.attention-yellow}"
    textColor: "{colors.story-ink}"
    rounded: "999px"
    padding: "12px 20px"
  button-store:
    backgroundColor: "{colors.action-teal}"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.control}"
    padding: "11px 20px"
---

# Design System: Attention 9.0

## Overview

**Creative North Star: "Semai Karsa — panggung lembar cerita"**

Landing page dark-first: langit navy, portal maskot, rangkaian acara bernomor, lima kartu kompetisi berwarna, tiket fisik kuning, lalu merchandise dan FAQ pada surface gelap. Kartu Tentang memakai midnight indigo dengan teks terang dan portal maskot emas sebagai focal point. Warna cerah milik identitas Attention, bukan background pastel seluruh section. Toko operasional dan workspace panitia tetap mengutamakan keterbacaan tugas.

Komposisi beranda dan halaman karya mengikuti empat layar final Google Stitch. HTML ekspor lokal dapat dirender, tetapi sejumlah gambar eksternalnya tidak tersedia; gunakan aset resmi lokal. Isi dan keputusan operasional berasal dari `src/content/attention.ts` serta brief redesign, bukan contoh teks sementara dalam HTML.

**Key Characteristics:**
- Logo, wordmark, maskot, dan api memakai gambar asli dari `stitch-reference/`.
- CTA tiket berwarna kuning dan selalu menuju Floevent resmi.
- Navy `#0b1228` menyatukan halaman; `#111a38` dan `#162247` memberi kedalaman tanpa pergantian warna drastis.
- Kartu cerita memakai surface malam dengan kedalaman panel biru; tiket kuning menjadi focal point di bidang navy.
- Form, katalog, dan dashboard memprioritaskan kejelasan serta kontras.

## Colors

Lima warna resmi ada di `stitch-reference/07-palet-warna.png`. Navy mendominasi landing page; kertas melapisi kebutuhan baca operasional.

### Primary
- **Kuning tiket** (`#feb916`): pembelian tiket dan cahaya portal.
- **Navy portal** (`#0b1228`): background utama, pembuka, panggung lomba, merchandise, footer.

### Secondary
- **Pink** (`#ec369a`), **cyan** (`#07c0e6`), **hijau** (`#5be550`), **ungu** (`#9253c1`): penanda kategori, bukan teks isi panjang.
- **Teal aksi** (`#006f88`): tombol operasional pada bidang terang.

### Neutral
- **Kertas cerita** (`#fffbf2`) dan **tinta** (`#141b31`): kartu karya dan form operasional, bukan kartu Tentang atau background section.
- **Malam** (`#111a38`) dan **panel** (`#162247`): variasi surface yang dekat dengan navy utama.
- **Putih hangat** (`#f8f4ea`): teks utama di layar gelap.

**The Ticket Rule.** Kuning menjadi isyarat utama untuk tiket, bukan warna umum seluruh tombol.

## Typography

**Display Font:** Boogaloo, self-hosted melalui `next/font/local`.
**Body Font:** Capriola, self-hosted melalui `next/font/local`.

Boogaloo membawa energi poster festival; Capriola menjaga detail tenggat, kontak, form, dan data pesanan mudah dibaca. Wordmark resmi tetap gambar, bukan tulisan ulang.

- **Display:** `clamp(2.75rem, 6vw, 6rem)`, line-height `1.05`, untuk judul pembuka.
- **Body:** `1rem`, line-height `1.65`, lebar bacaan umumnya 55–67ch.
- **Label:** sekitar `.85rem` untuk metadata singkat, tidak untuk paragraf.

## Layout

Shell maksimal `1240px` dengan gutter `clamp(20px, 4.2vw, 60px)`. Jarak antar bab memakai `clamp(66px, 9vw, 132px)`. Pada 1440px hero membagi copy dan portal; pada 390px urutannya logo, portal, tagline, informasi, tiket, toko, karya.

Navigasi desktop berganti menu `<details>` pada lebar di bawah 1200px. Rangkaian Acara mengikuti lintasan zig-zag pada desktop dan garis vertikal pada HP; angka 01–03 serta tenggat resmi tetap terbaca. Lima disiplin tampil lima kolom pada desktop, tiga pada tablet, dua pada HP. Halaman karya menampilkan satu kartu per baris pada HP. Toko memakai grid dua kolom di HP, empat pada desktop. Dashboard memakai sidebar pada desktop dan navigasi horizontal yang dapat digeser pada HP.

## Elevation & Depth

Lapisan navy menciptakan kedalaman utama; cahaya portal dan satu tiket kuning menjadi aksen terbesar. Lembar cerita memakai bayangan lunak. Kartu merchandise di landing memakai panel navy dengan border halus; katalog dan dashboard operasional tetap mengutamakan tugas. Animasi portal dan gerak maskot mati saat `prefers-reduced-motion: reduce`.

## Shapes

Tiket memakai sudut kecil, garis perforasi, dua takik, bingkai dalam, dan tekstur cetak halus. Lembar cerita memakai sudut asimetris. Transisi antarbagian memakai lengkung pendek. Motif bunga background berasal dari potongan `06-logo-latar.png` dengan opacity rendah, bukan gambar panduan logo. Kontrol operasional memiliki radius `12px`; tombol tiket membulat penuh.

## Components

### Buttons
- **Tiket:** kuning dengan teks navy; tautan eksternal membuka tab baru dengan `noopener noreferrer`.
- **Karya:** cyan pucat dengan teks teal; label aksesibel menyebut kategori.
- **Operasional:** teal gelap dengan teks putih dan tinggi sentuh minimal 44px.
- **Disabled:** menjelaskan ketidaktersediaan tanpa membuka aksi.

### Cards / Containers
- **Kategori karya:** kertas hangat, border mengikuti warna kategori, informasi tenggat dan PJ, tautan PDF terpisah dari formulir.
- **Produk:** foto katalog nyata, nama dan harga resmi; showcase landing memakai panel navy. Empty state kecil bila katalog kosong.
- **Admin:** bidang putih untuk tabel, statistik, serta form; navigasi berada di bidang navy.

### Inputs / Fields
- Form dan filter menggunakan bidang putih, garis netral, teks tinta, outline fokus 3px, serta status error dalam teks.

### Navigation
- Header sticky menampilkan logo resmi dan tiket; keranjang dapat diakses dari toko pada layar 320–350px.
- Menu HP menutup dengan Escape; FAQ memakai `<details>` yang tetap bekerja tanpa JavaScript.
- FAQ pada background malam memakai teks terang, divider tipis, dan tautan cyan.

## Do's and Don'ts

### Do:
- **Do** pertahankan tagline resmi, tenggat 18 Desember 2026, kontak PJ, halaman PDF, dan Google Form di data sumber.
- **Do** gunakan `https://floevent.id/tanangodinkk/attention-90/tickets` sebagai satu-satunya URL tiket.
- **Do** bandingkan layout dengan `visual-review/stitch-*.png` dan pratinjau dark-first `visual-review/polish-*.png`; `after-*.png` ialah desain cream sebelum revisi.
- **Do** bedakan tugas pengunjung tiket, peserta karya, pembeli merchandise, dan panitia.
- **Do** pertahankan lima kartu kompetisi berwarna beserta rotasi, huruf besar, dan penomorannya.

### Don't:
- **Don't** reka tanggal, lokasi, harga, stok, sponsor, atau produk.
- **Don't** salin gambar eksternal sementara dari ekspor Stitch atau gambar panduan logo sebagai konten.
- **Don't** tampilkan form transaksi aktif tanpa konfigurasi dan persetujuan produksi.
- **Don't** isi kartu Tentang atau satu section landing dengan cream atau pastel; batasi bidang terang pada tiket, portal maskot, dan aksen resmi.

Referensi proses: `docs/redesign-plan.md`, `docs/redesign-design-system.md`, `docs/redesign-qa.md`. Panduan desain sebelum merchandise aktif disimpan di `docs/design-legacy.md`.
