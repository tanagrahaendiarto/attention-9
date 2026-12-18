# Rencana redesign Attention 9.0

## R0 — Baseline

- Dasar kerja: `feat/attention-full-redesign` dari `origin/feat/attention-merch-store` (`f1c6562`). `origin/main` (`ae3839e`) digabung dengan merge commit lokal `1f672a1`, tanpa menyentuh `main` atau feature branch asal.
- Website production sebelum redesign: `visual-review/before-production-{desktop,mobile}.png`.
- Empat layar final Stitch dirender dari ZIP unduhan lokal ke `visual-review/stitch-{home,submission}-{desktop,mobile}.png`.
- URL proyek Stitch membuka kerangka aplikasi tanpa isi pada browser anonim. Gambar yang ditaut dari ekspor HTML tidak tersedia dalam tangkapan lokal; gunakan struktur dan tata letak ekspor bersama aset asli di `stitch-reference/`.
- `docs/integration-plan.md` dan `AGENTS.md` tidak tersedia di repositori. PRD dan DESIGN lama mendokumentasikan fase sebelum merchandise; implementasi fitur dan brief redesign kini menjadi acuan.
- Route publik: `/`, `/kumpulkan-karya`, `/store`, `/store/product/[slug]`, `/store/cart`, `/store/checkout`, `/store/orders`, `/store/orders/[orderNumber]`. Admin: `/admin/login`, `/admin`, `/admin/produk`, `/admin/produk/baru`, `/admin/produk/[id]`, `/admin/kategori`, `/admin/orders`, `/admin/orders/[id]`.

## Arah dan tahap

**Semai Karsa — Creative Playground.** Hero tetap dunia malam dan portal Stitch; perjalanan beralih ke kertas hangat, panggung kompetisi berwarna, tiket fisik, lalu panggung merchandise. Operasional toko terang dan jelas; dashboard admin bersih, padat, dan terpisah dari dekorasi festival. Logo, maskot, dan api hanya memakai aset resmi.

1. R1: token global, navigasi, footer, state interaksi, dan responsivitas dasar.
2. R2: komposisi beranda, panggung tiga tahap, lima kompetisi, tiket fisik, showcase katalog, dan FAQ.
3. R3: halaman karya; jaga data, `guidePage`, PDF, dan formulir.
4. R4: konsistensi katalog, produk, keranjang, checkout, bukti pembayaran, dan pelacakan tanpa mengubah bisnis.
5. R5: sidebar admin, tabel/daftar, filter, form, notifikasi, dan empty state tanpa mengubah actions.
6. R6–R7: tujuh viewport, reduced motion, perbandingan tangkapan dengan Stitch, koreksi visual.
7. R8–R9: typecheck, build, pengujian browser, review dan laporan QA. Tes transaksi yang menulis data hanya pada database uji terisolasi.

## Batas keamanan

`ATTENTION_ORDERS_ENABLED=false` di environment utama. Tidak ada migrasi atau perubahan RLS/RPC. Jangan merge, push, atau deploy production tanpa persetujuan terpisah.

## Progres

R0–R5: baseline, sistem visual, beranda, karya, toko publik, dan shell admin diterapkan. R6–R7: render 320–1440px diperiksa dan diperbaiki. R8: build dan QA browser untuk jalur publik lulus. R9: catatan perbandingan dan keterbatasan tercatat di `docs/redesign-qa.md`. Alur admin autentikasi dan transaksi penuh **belum selesai diverifikasi** karena tidak tersedia akun serta database uji terisolasi.
