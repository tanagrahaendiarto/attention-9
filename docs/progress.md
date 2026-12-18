# Progres integrasi Attention 9.0

Status: Semua blocker produksi telah diatasi. Lihat `qa-report.md` untuk bukti pengujian.

P5 telah selesai. Migrasi `0001`–`0011` dan `0013`–`0022` diterapkan pada `Attention DB` (`xvfzngjxmdldbhqsfjdo`, Singapura). `0012` tidak diterapkan.

## P6–P9 (lokal terisolasi)

- Stack Supabase lokal Attention berjalan di container terpisah (`attention-p6-isolated-20261212`). Container dan database Karsa tidak digunakan.
- Migrasi lokal diterapkan: 23 migrasi (termasuk 0023_stock_integrity).
- Regresi SQL lokal lulus: 6 file — `fase-4-2.sql`, `checkout-safety.sql`, `admin-catalog-sales.sql`, `categories.sql`, `product-image-policy.sql`, `stock-integrity.sql` — semua `ROLLBACK`.
- Typecheck dan production build lulus.
- Playwright smoke test lulus pada 390, 768, 1440 px.
- Upload gambar produk berhasil diuji via browser.
- Formulir kategori berfungsi (tambah, edit, nonaktifkan, hapus).
- Tambah stok berfungsi; idempotency diverifikasi.

## Perbaikan blocker produksi

### 1. Integritas stok (migration 0023)

- `admin_save_product` tidak lagi menulis stok pada UPDATE. Stok hanya berubah via:
  - `admin_add_product_stock` (tambah atomik + idempoten, request_id)
  - `admin_adjust_stock` (delta untuk koreksi admin, audit trail ke `product_stock_additions`)
- CHECK constraint `products_stock_nonnegative` mencegah stok negatif.
- Form edit produk: stok disembunyikan, pesan "Gunakan 'Tambah stok' untuk mengubah stok".
- Stok masih ditampilkan di form create (diperlukan untuk INSERT pertama).

### 2. Audit idempotensi

- `adminSaveProductAction`: UUID produk dihasilkan di client (`useRef(crypto.randomUUID())`), bukan server.
- `adminAddStockAction`: `request_id` dari client form (`useRef(crypto.randomUUID())`), bukan server.
- Validasi UUID format di server action sebelum kirim ke RPC.
- Retry (double-click) dengan `request_id` sama ditolak (`STOCK_REQUEST_MISMATCH`).
- Setiap submit baru menghasilkan `request_id` baru (komponen form remount).

### 3. Rate limiting dan keamanan

- `CHECKOUT_HMAC_SECRET` ditambahkan sebagai env var terpisah dari `SUPABASE_SERVICE_ROLE_KEY`.
- Production: `CHECKOUT_HMAC_SECRET` wajib diisi. Jika kosong, checkout ditolak.
- Trusted IP header: `CHECKOUT_TRUSTED_IP_HEADER` env var (Vercel: `x-vercel-forwarded-for`).
- Jangan pernah expose `CHECKOUT_HMAC_SECRET` atau `SUPABASE_SERVICE_ROLE_KEY` di laporan publik.

### 4. Gambar yatim

- Tetap prosedur recovery manual. Cleanup otomatis belum diimplementasi.

## Ditolak sampai produksi

- `ATTENTION_ORDERS_ENABLED` tetap `false`.
- Jangan jalankan migrasi tambahan ke database utama tanpa persetujuan.
- Jangan aktifkan `ATTENTION_ORDERS_ENABLED` sebelum verifikasi item di `qa-report.md`.
