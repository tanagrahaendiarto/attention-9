# Integrasi Attention 9.0 — 18 Desember 2026

Status: integrasi kode selesai; pemeriksaan runtime dan Preview masih menunggu lingkungan yang dapat menjalankannya. Belum siap merge atau aktivasi transaksi.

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

| Pemeriksaan | Status sesi integrasi |
| --- | --- |
| Audit branch, worktree, staged/unstaged/untracked dan backup | Selesai; fetch jaringan gagal, remote diverifikasi melalui API |
| Konten resmi, PDF, 22 migrasi identik, keutuhan semua file worktree lama | Lulus pemeriksaan Python terhadap sumber Git dan manifest backup |
| Sintaks skrip JavaScript | Lulus `node --check`; eksekusi skrip Node yang memanggil Git lokal terhambat `spawnSync git EPERM` |
| UI UX Pro Max | Audit sumber: navigasi relatif, header/footer bersama, skip link, responsivitas; render belum diverifikasi |
| Instalasi dependency | Gagal: cache tidak lengkap (`ENOTCACHED`), registry tidak dapat diakses (`EAI_AGAIN`) |
| Production build | Belum berjalan: `next: not found` akibat dependency tidak tersedia |
| TypeScript | Belum berjalan: compiler lokal tidak tersedia |
| SQL regression enam file | Belum berjalan di sesi ini; PostgreSQL/Docker tidak tersedia lokal |
| Playwright, katalog/detail/cart/checkout nonaktif, responsive 390/768/1440 | Disiapkan; browser lokal gagal membuka cache daemon (`EROFS`), belum dinyatakan lulus |
| Auth admin/non-admin, produk/kategori, stok konkuren/idempotensi | Disiapkan untuk database lokal kosong; belum dinyatakan lulus |
| Payment lifecycle dan Storage API | Disiapkan untuk database lokal kosong; belum dinyatakan lulus |
| Vercel Preview dan konfigurasi production | Belum diverifikasi |

`scripts/check-integration.mjs` memeriksa konten resmi, PDF dan byte seluruh migrasi terhadap basis merchandise. `scripts/qa-visual.mjs` mempertahankan pengujian visual terdahulu. `scripts/qa-store.mjs` menguji navigasi, Auth, CRUD awal, checkout nonaktif, idempotensi/konkurensi, upload bukti privat, penolakan/unggah ulang/persetujuan, penyelesaian dan tracking.

Workflow `.github/workflows/integration.yml` menjalankan Supabase lokal sekali pakai tanpa secret production. `scripts/qa-isolated.mjs` hanya menerima API/database pada `127.0.0.1`; fixture menolak database yang berisi produk, pesanan, atau admin. Server port 3208 selalu menonaktifkan transaksi; server port 3209 mengaktifkannya hanya untuk pengujian lokal. Enam regresi SQL melakukan rollback. Bootstrap Storage tiruan tidak dijalankan; lifecycle browser memakai Auth dan Storage lokal sebenarnya. Screenshot disimpan sebagai artifact CI.

## Database dan deployment

Seluruh 22 migration `0001`–`0011`, `0013`–`0023` dipertahankan tanpa perubahan. RLS, Storage policies, atomic inventory, idempotency, rate limiting, dan Auth tidak diganti. Database Karsa tidak digunakan. Tidak ada migration, transaksi, atau penulisan data pada database production selama integrasi.

Dokumen sebelumnya menyebut Attention DB `xvfzngjxmdldbhqsfjdo` telah sampai 0022; status remote ini belum diperiksa ulang. Migration 0023 tetap pending verifikasi production. `.env.example` menetapkan `ATTENTION_ORDERS_ENABLED=false`, tetapi template tidak membuktikan nilai environment Vercel. Nilai Production dan Preview harus diverifikasi langsung sebelum persetujuan akhir.

PR hanya untuk review Preview. Tidak ada merge ke main maupun deployment production yang diizinkan oleh pekerjaan ini.
