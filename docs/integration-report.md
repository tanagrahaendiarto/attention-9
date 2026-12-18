# Integrasi Attention 9.0 — 18 Desember 2026

Status: integrasi kode dan CI lokal terisolasi lulus pada commit `3a791fc`. Vercel Preview check berstatus sukses, tetapi halaman Preview dibalik SSO sehingga uji browser langsung dan verifikasi `ATTENTION_ORDERS_ENABLED=false` di production belum bisa dilakukan. Belum siap merge atau aktivasi transaksi.

## Audit sumber

- Basis merchandise: `f1c6562655e51b8be79b3ea2536b14b9bf32829a`.
- Main terbaru: `7a867012275ede1bff731d26fdacc9e5af7ac74e`.
- `git fetch origin` dicoba pada repository sebenarnya, tetapi gagal karena DNS `github.com`. Daftar seluruh branch remote diverifikasi melalui konektor GitHub; SHA main dan merchandise cocok dengan lokal. Branch remote ketiga, `feat/attention-editorial-redesign`, tidak dipakai sebagai sumber.
- Main lokal masih `aa0202a`. Worktree redesign memakai commit `1f672a1`, ditambah perubahan yang belum di-commit. Checkpoint Git `878e5f0` tidak memuat seluruh pembaruan terakhir pada disk.
- Sumber redesign terbaru: direktori lokal `WEB TIKETING-full-redesign`; perubahan visual dan aset yang diperlukan dibawa tanpa redesign tambahan. Perubahan CSS gelap di worktree merchandise juga sudah tercakup di sumber ini.
- Lima worktree lama diaudit. Tiga worktree hotfix hanya memiliki perbedaan akhir baris. Metadata empat linked worktree masih menunjuk path Windows; tidak diperbaiki atau dihapus selama integrasi.
- Arsip kelima worktree, patch staged/unstaged, manifest SHA-256, serta bundle seluruh refs disimpan di direktori saudara `integration-backup-20261218`. Isi arsip diverifikasi terhadap manifest. File asli dan checkpoint lama tetap tersedia.
- Worktree baru: `WEB TIKETING-store-integration`, branch `feat/attention-store-integration`.

## Hasil integrasi

Main digabung dari basis merchandise. Satu konflik di `src/app/layout.tsx` diselesaikan secara manual: metadata memakai deskripsi resmi main, sedangkan `CartProvider` tetap membungkus aplikasi. Konten panitia, lima kategori, PJ, Google Form, dan PDF dipertahankan. Tanggal acara dan batas tiket 16 Januari 2027; tenggat karya 18 Desember 2026.

Navigasi internal menggunakan satu aplikasi Next.js dan path relatif; toko serta keranjang tidak membuka tab baru. Tiket Floevent menggunakan tab baru. Root layout mempertahankan state keranjang antarhalaman. Redesign sebelumnya dibawa bersama CSS operasional toko/admin.

Bug form produk baru ditemukan saat audit: UUID sebelumnya dikirim pada field `create`, sedangkan action mengharapkan `id` dan `create=1`. Form diperbaiki tanpa mengubah otorisasi atau kontrak action. Konfigurasi lokasi toko mengikuti data panitia yang masih kosong, sehingga tidak menyatakan lokasi yang belum dikonfirmasi.

## Halaman

| Fungsi | Route |
| --- | --- |
| Landing Attention | `/` |
| Kumpulkan Karya | `/kumpulkan-karya` |
| Katalog | `/store` |
| Detail produk | `/store/product/[slug]` |
| Keranjang | `/store/cart` |
| Checkout | `/store/checkout` |
| Pelacakan | `/store/orders` |
| Detail pesanan dan unggah bukti | `/store/orders/[orderNumber]?token=...` |
| Login panitia | `/admin/login` |
| Dashboard | `/admin` |
| Produk, tambah, ubah | `/admin/produk`, `/admin/produk/baru`, `/admin/produk/[id]` |
| Kategori | `/admin/kategori` |
| Pesanan dan verifikasi | `/admin/orders`, `/admin/orders/[id]` |

## Pengujian dan batas bukti

| Pemeriksaan | Status |
| --- | --- |
| Konten resmi, PDF, 22 migrasi identik, `.env.example` disabled | Lulus di `scripts/check-integration.mjs` |
| `npm run build`, `npx tsc --noEmit` | Lulus lokal dan CI |
| `scripts/qa-visual.mjs` (semua route, journey, form, 320–1440px) | Lulus lokal dan CI |
| SQL regression enam file | Lulus di CI (`fase-4-2`, `checkout-safety`, `admin-catalog-sales`, `categories`, `product-image-policy`, `stock-integrity`) |
| Playwright `scripts/qa-store.mjs` (390/768/1440, admin Auth/non-admin, kategori/produk/foto, stok konkuren/idempotensi, checkout nonaktif, keranjang persisten, tab Floevent baru, upload bukti privat, tolak/unggah ulang/approve, selesaikan, tracking) | Lulus di CI pada Supabase lokal kosong (`50335469446`, head `3a791fc`); tidak bisa dijalankan lokal karena tidak ada Docker/PostgreSQL |
| CI `push` dan `pull_request` | `push` lulus; `pull_request` diverifikasi setelah commit laporan |
| Vercel Preview check untuk `3a791fc` | Sukses (`https://vercel.com/pemula1/attention-9/J651eCezH1GgjLhfotq4XwiLNGLF`); Preview `https://attention-9-git-feat-attention-store-integration-pemula1.vercel.app` dibalik SSO, uji browser langsung belum dilakukan |
| `ATTENTION_ORDERS_ENABLED=false` di environment Vercel production | Belum bisa diverifikasi tanpa akses dashboard/token Vercel; template `.env.example` bernilai `false` |

Perbaikan selama iterasi CI: URL Supabase lokal diteruskan sebagai argumen posisi `psql`; label kategori yang membungkus `<select>` dicocokkan lewat `getByLabel("Kategori")`; konfirmasi bukti pembayaran kini dirender halaman pesanan saat status `WAITING_VERIFICATION` karena `ProofForm` di-unmount oleh revalidasi; E2E menunggu status `Lunas · Selesai` sebelum assertion penyelesaian.

`scripts/check-integration.mjs` memeriksa konten resmi, PDF dan byte seluruh migrasi terhadap basis merchandise. `scripts/qa-visual.mjs` mempertahankan pengujian visual terdahulu. `scripts/qa-store.mjs` menguji navigasi, Auth, CRUD awal, checkout nonaktif, idempotensi/konkurensi, upload bukti privat, penolakan/unggah ulang/persetujuan, penyelesaian dan tracking.

Workflow `.github/workflows/integration.yml` menjalankan Supabase lokal sekali pakai tanpa secret production. `scripts/qa-isolated.mjs` hanya menerima API/database pada `127.0.0.1`; fixture menolak database yang berisi produk, pesanan, atau admin. Server port 3208 selalu menonaktifkan transaksi; server port 3209 mengaktifkannya hanya untuk pengujian lokal. Enam regresi SQL melakukan rollback. Bootstrap Storage tiruan tidak dijalankan; lifecycle browser memakai Auth dan Storage lokal sebenarnya. Screenshot disimpan sebagai artifact CI.

## Database dan deployment

Seluruh 22 migration `0001`–`0011`, `0013`–`0023` dipertahankan tanpa perubahan. RLS, Storage policies, atomic inventory, idempotency, rate limiting, dan Auth tidak diganti. Database Karsa tidak digunakan. Tidak ada migration, transaksi, atau penulisan data pada database production selama integrasi.

Dokumen sebelumnya menyebut Attention DB `xvfzngjxmdldbhqsfjdo` telah sampai 0022; status remote ini belum diperiksa ulang. Migration 0023 tetap pending verifikasi production. `.env.example` menetapkan `ATTENTION_ORDERS_ENABLED=false`, tetapi template tidak membuktikan nilai environment Vercel. Nilai Production dan Preview harus diverifikasi langsung sebelum persetujuan akhir.

PR hanya untuk review Preview. Tidak ada merge ke main maupun deployment production yang diizinkan oleh pekerjaan ini.
