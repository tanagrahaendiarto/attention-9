# Attention 9.0

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pengunjung acara membeli tiket melalui Floevent. Peserta lomba terdaftar membaca juknis dan mengirim karya melalui formulir panitia. Pembeli merchandise memakai toko, keranjang, dan pelacakan pesanan. Panitia mengelola katalog dan pesanan melalui dashboard terlindungi.

## Product Purpose

Satu pintu bagi informasi Attention 9.0, pembelian tiket eksternal, pengumpulan karya, dan merchandise resmi.

## Operating Context

Pendaftaran lomba telah ditutup. Tenggat karya 18 Desember 2026. Tiket diproses Floevent; pengumpulan karya diproses Google Form. Pesanan merchandise hanya tersedia jika feature flag diaktifkan dengan persetujuan terpisah.

## Capabilities and Constraints

Next.js, React, TypeScript, CSS tulisan tangan, Supabase, server actions, autentikasi admin, RLS, validasi, integritas stok, dan rate limit tetap dipertahankan. Jangan gunakan data pesanan atau database produksi untuk pengujian transaksi sintetis. Jangan membuat klaim tanggal, lokasi, harga, stok, atau sponsor tanpa konfirmasi.

## Brand Commitments

Attention 9.0, IKAMASI IPB, tema Semai Karsa, tagline “Mekarkeun Jiwa Ngasah Karya”. Gunakan aset asli `stitch-reference/` dan komposisi empat layar final Google Stitch yang diekspor di ZIP lokal.

## Evidence on Hand

Konten resmi di `src/content/attention.ts`; guidebook di `public/guidebook-karsa-fest-2026.pdf`; desain lama di `DESIGN.md`; ekspor Stitch di ZIP unduhan lokal. Foto merchandise hanya berasal dari katalog aktual.

## Product Principles

Bedakan jalur tiket, karya, dan merchandise. Utamakan informasi resmi. Pertahankan aksesibilitas dan keamanan setiap interaksi.
