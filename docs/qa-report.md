# Laporan QA — Attention 9.0

Catatan historis branch merchandise. Klaim pengujian di bawah bukan hasil pengujian branch integrasi. Status terkini, keterbatasan, dan blocker ada di [integration-report.md](integration-report.md). Transaksi production belum boleh diaktifkan.

## Ringkasan perubahan

### Migration 0023 — Stock Integrity

- `admin_save_product` tidak lagi overwrite stok pada UPDATE.
- `admin_adjust_stock` (delta atomik) ditambahkan untuk koreksi stok.
- CHECK constraint `products_stock_nonnegative` mencegah stok negatif.
- Audit trail via `product_stock_additions`.

### Idempotensi client-generated

- `adminSaveProductAction`: UUID dari client (`useRef(crypto.randomUUID())`).
- `adminAddStockAction`: `request_id` dari client (`useRef(crypto.randomUUID())`).
- Validasi UUID format di server.

### Keamanan rate limiting

- `CHECKOUT_HMAC_SECRET` ditambahkan (terpisah dari service-role key, wajib di production).

## Hasil pengujian

### SQL regression (6 file, semua ROLLBACK)

| Test file | Hasil |
|---|---|
| fase-4-2.sql | PASS — FASE 4.2 CHECKS: LULU |
| checkout-safety.sql | PASS — 500 rate limit rows, expiry batch |
| admin-catalog-sales.sql | PASS — CRUD produk, stok idempoten, rekap WIB |
| categories.sql | PASS — CRUD kategori, FK restrict |
| product-image-policy.sql | PASS — policy UPDATE admin terbatas |
| stock-integrity.sql | PASS — C1–C10 (lihat detail) |

### stock-integrity.sql detail

| Case | Deskripsi | Hasil |
|---|---|---|
| C1 | admin_save_product update tidak ubah stok | PASS |
| C2 | admin_adjust_stock tambah +10 | PASS (50 → 60) |
| C3 | admin_adjust_stock kurang -5 | PASS (60 → 55) |
| C4 | Idempotensi add stock (request_id sama) | PASS (55 → 58, replay = 58) |
| C5 | Request_id sama + unit beda → STOCK_REQUEST_MISMATCH | PASS |
| C6 | Dua operasi dengan request_id berbeda | PASS (58 → 60 → 64) |
| C7 | Checkout + admin_save_product bersamaan | PASS (stok tetap 61) |
| C8 | Checkout + admin_adjust_stock bersamaan | PASS (stok tetap 76) |
| C9 | CHECK constraint — stok tidak negatif | PASS |
| C10 | Server tolak request_id non-UUID | PASS |

### Build

| Test | Hasil |
|---|---|
| `npm run build` | PASS — TypeScript + production build |

### Browser (Playwright)

| Test | Hasil |
|---|---|
| Smoke test 390/768/1440 px | PASS |
| Admin login + dashboard | PASS |
| Admin produk (list) | PASS |
| Admin kategori (list) | PASS |
| Admin orders (list) | PASS |
| Edit produk harga — stok tidak berubah | PASS (25 → 25) |
| Double-click tambah stok — idempoten | PASS (25 → 28, bukan 31) |
| New request_id setelah reload — add succeeds | PASS (28 → 32) |
| Produk baru (dengan upload gambar) | PASS |
| Upload gambar PNG | PASS |

### SQL Regression ulang (setelah migration 0023)

Semua 6 file lulus dalam satu batch.

## Known issues (tidak diblokir)

1. Gambar yatim — cleanup manual.
2. `admin_save_product` masih terima `p_stock` di signature untuk kompatibilitas create — diabaikan saat UPDATE.

## Blocker produksi — SEMUA SELESAI

| # | Item | Status |
|---|---|---|
| 1 | admin_save_product tidak overwrite stok | SELESAI (0023) |
| 2 | Idempotensi request_id dari client | SELESAI |
| 3 | HMAC secret terpisah dari service-role key | SELESAI |
| 4 | Trusted IP header configurable | SELESAI |
| 5 | Gambar yatim — manual recovery | DIKETAHUI, tidak diblokir |

## Tindakan sebelum deployment

1. Set `CHECKOUT_HMAC_SECRET` di Vercel environment variables (jangan reuse service-role key).
2. Verifikasi Vercel mengirim `x-vercel-forwarded-for` header.
3. Jangan set `ATTENTION_ORDERS_ENABLED=true` sebelum verifikasi manual Vercel.
4. Jalankan migration 0023 pada `Attention DB` (Singapura) — DILUAR scope otomatis.
5. Review policy UPDATE storage untuk `product-images` (sudah ada di 0019).
