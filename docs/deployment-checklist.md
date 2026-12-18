# Deployment Checklist — Attention 9.0

Branch integrasi: `feat/attention-store-integration`. Checklist lama di bawah adalah riwayat merchandise, bukan bukti kelulusan integrasi. Lihat [integration-report.md](integration-report.md).

Gerbang integrasi: Preview boleh dibuat untuk review; jangan merge ke `main`, deploy production, menerapkan migration production, atau mengaktifkan transaksi production. Pastikan `ATTENTION_ORDERS_ENABLED=false` pada Preview dan Production melalui dashboard Vercel. Pengujian transaksi hanya pada Supabase lokal sekali pakai.

## Pre-deployment

- [x] Migration 0023 (`0023_stock_integrity.sql`) siap dan diuji lokal
- [x] `.gitignore` mencakup `.env*`, `*.log`, `work/`
- [x] Build production lulus (`npm run build`)
- [x] SQL regression 6 file lulus (ROLLBACK)
- [x] `useRef` idempotensi: dua tambah stok berturut-turut tanpa reload berhasil
- [x] `CHECKOUT_HMAC_SECRET` wajib diisi, tidak fallback service-role key
- [x] Trusted IP header: `x-vercel-forwarded-for` (Vercel default)
- [x] Tagline, Google Form, guidebook, tenggat, kontak PJ tetap tersimpan
- [ ] **Migration 0023 di-apply ke Attention DB (Singapura)** — DILUAR scope otomatis
- [ ] **Set `CHECKOUT_HMAC_SECRET` di Vercel** — 32+ char random, jangan reuse service-role key
- [ ] **Verifikasi Vercel kirim `x-vercel-forwarded-for`** — cek request headers di Vercel logs
- [ ] **Hapus `.env.local.bak.attention` dan `.env.local.bak.prod`** dari working directory
- [ ] **Hapus backup environment lain** yang ada di working directory

## Vercel Environment Variables

### Preview (branch `feat/attention-merch-store`)

| Variable | Value | Target |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xvfzngjxmdldbhqsfjdo.supabase.co` | Preview, Production |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` (dari Supabase dashboard) | Preview, Production |
| `SUPABASE_SERVICE_ROLE_KEY` | (dari Supabase dashboard) | Preview, Production |
| `CHECKOUT_HMAC_SECRET` | (generate 32+ char random) | Preview, Production |
| `CHECKOUT_TRUSTED_IP_HEADER` | `x-vercel-forwarded-for` | Preview, Production |
| `ATTENTION_ORDERS_ENABLED` | `false` | Preview, Production |
| `ADMIN_WHATSAPP_NUMBER` | (nomor panitia) | Preview, Production |
| `NEXT_PUBLIC_TICKET_URL` | (URL tiket Floevent atau kosong) | Preview, Production |

### Production

- Sama seperti Preview, tapi pastikan `ATTENTION_ORDERS_ENABLED` tetap `false`
- `CHECKOUT_HMAC_SECRET` harus berbeda dari Preview

## Migration 0023 — Dry-run sebelum apply

```bash
# Dry-run (read-only, tidak mengubah DB)
supabase migration list --remote=xvfzngjxmdldbhqsfjdo
supabase db push --remote=xvfzngjxmdldbhqsfjdo --dry-run

# Verifikasi yang pending: 0023_stock_integrity.sql
# Efek: CHECK constraint + admin_adjust_stock RPC + admin_save_product UPDATE tanpa stok

# Setelah verifikasi dan persetujuan, apply:
supabase db push --remote=xvfzngjxmdldbhqsfjdo
```

## Admin Account Setup

Setelah migration 0023 diterapkan, buat akun admin resmi:

```sql
-- 1. Buat akun di Supabase Dashboard → Authentication → Users
--    Email: [email panitia]
--    Auto-confirm user

-- 2. Dapatkan UUID user dari auth.users
SELECT id FROM auth.users WHERE email = '[email panitia]';

-- 3. Tambahkan ke admin_users
INSERT INTO public.admin_users (user_id, name)
VALUES ('UUID-PENGGUNA', 'Nama Panitia');
```

Nama panitia harus 2–80 karakter.

## Verifikasi Manual (Preview)

1. Buka preview URL dari Vercel
2. Test admin login dengan akun admin baru
3. Test: create produk → edit produk (stok tidak berubah)
4. Test: tambah stok dua kali berturut-turut (idempoten)
5. Test: edit + tambah stok bersamaan (stok tetap konsisten)
6. Test: retry tambah stok (double-click) → ditolak dengan `STOCK_REQUEST_MISMATCH`
7. Test: reload halaman, tambah stok lagi → request_id baru, berhasil
8. Test: checkout flow (jika `ATTENTION_ORDERS_ENABLED=true` untuk testing)
9. Test: upload bukti pembayaran
10. Test: verifikasi pembayaran oleh admin
11. Test: tracking pesanan (order_number + access_token)

## Aktivasi Orders — di luar integrasi ini

Kelulusan pengujian atau persetujuan Preview tidak mengizinkan aktivasi transaksi. Pertahankan `ATTENTION_ORDERS_ENABLED=false`. Aktivasi, migration production, merge, dan deployment production memerlukan instruksi pemilik selanjutnya.

## Post-deployment

- [ ] Monitor Vercel logs untuk error checkout
- [ ] Monitor Supabase untuk anomali stok
- [ ] Verifikasi cron job `attention-expire-orders` berjalan (0018)
- [ ] Verifikasi cron job `attention-trim-jobs` berjalan (0018)
- [ ] Dokumentasi admin guide untuk panitia
