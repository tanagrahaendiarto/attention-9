# Arsitektur database Attention

Status historis: migrasi `0001`–`0011` dan `0013`–`0022` tercatat telah diterapkan pada `Attention DB` (`xvfzngjxmdldbhqsfjdo`, Singapura). `0012` sengaja tidak ada. Repository juga memuat `0023_stock_integrity.sql`; penerapannya di production belum diverifikasi ulang. Integrasi tidak menjalankan migrasi production. Status pengujian saat ini ada di [integration-report.md](integration-report.md).

## Pemisahan dan alur akses

- Gunakan proyek Supabase baru yang terisolasi. Jangan gunakan URL, key, storage, data, atau database Karsa.
- Browser memakai URL dan publishable key. RLS serta RPC membatasi akses; key tersebut bukan kredensial admin.
- Aplikasi memeriksa sesi dengan `auth.getUser()` dan keanggotaan `public.admin_users`. Action admin juga memanggil `requireAdmin()`; RPC yang menulis memeriksa `private.is_admin()`.
- Checkout mengambil harga dari tabel produk dan mengunci stok dalam transaksi. RPC checkout terakhir hanya diberikan kepada `service_role`; kunci tersebut hanya berada di server.
- Pelanggan membaca pesanan melalui pasangan nomor dan token. Bucket `payment-proofs` privat; `product-images` publik untuk katalog.
- `ATTENTION_ORDERS_ENABLED=false` memblokir action checkout dan pencatatan bukti di aplikasi. Ini **bukan** sakelar database: kredensial istimewa dan RPC yang memiliki grant tetap mempunyai kemampuan masing-masing. Jangan membagikan kredensial istimewa.
- Skema `private` harus tetap tidak termasuk daftar exposed schemas Data API. Migrasi memberi `USAGE` terbatas karena policy memanggil helper; verifikasi konfigurasi proyek dan hak `EXECUTE` setelah migrasi.

## Inventaris migrasi

| Versi | Fungsi dan dependensi utama |
| --- | --- |
| 0001 | `pgcrypto` di `extensions`, skema `private`, helper schema grants. |
| 0002–0003 | Tabel inti, foreign key dan CHECK, indeks stok/status dan satu bukti pending. |
| 0004–0005 | Admin helper, token, nomor order WIB, kanonisasi keranjang dan checkout atomik awal. |
| 0006–0008 | Bukti dan verifikasi awal, status/cancel/expiry, pelacakan token. Fungsi tertentu diganti oleh versi berikutnya. |
| 0009–0011 | RLS tujuh tabel, grants, bucket `payment-proofs` dan policy awal. |
| 0012 | **Tidak ada dan sengaja dikecualikan.** Jangan mengambil file dari Karsa. |
| 0013–0014 | Batas unggah berdasarkan status/tenggat; batch expiry dan restock agregat. |
| 0015 | Rate limiting, batas reservasi, RPC checkout khusus `service_role`; fungsi awal dipindah ke `private`. |
| 0016–0017 | Slot bukti idempoten, metadata Storage, referensi mutasi unik, verifikasi bukti spesifik, pembatasan transisi/cancel. |
| 0018 | Mencoba memasang `pg_cron` dan membuat dua job `attention-*`. Ini efek samping nyata saat migrasi berjalan, bukan sekadar definisi. |
| 0019 | `pg_trgm`, indeks pencarian, bucket `product-images`, RPC katalog/stok dan RPC rekap existing. UI rekap bukan bagian scope. |
| 0020 | Pagination dan urutan antrean admin, menggantikan RPC sebelumnya. |
| 0021 | Status kategori, RPC CRUD admin, pencegahan penghapusan kategori yang dipakai dan trigger kategori aktif. |
| 0022 | Policy UPDATE admin untuk upsert gambar produk; diterapkan dan dicek secara read-only, tetapi belum diuji melalui Storage API. |
| 0023 | UPDATE informasi produk mempertahankan stok; koreksi stok atomik dan CHECK stok nonnegatif. |

## Temuan audit yang harus ditutup sebelum penggunaan produksi

1. **Upload foto produk:** `src/actions/admin.ts` memakai `upsert: true`, sedangkan `0019` hanya membuat policy `INSERT` dan `SELECT`. Migrasi `0022` menambah policy `UPDATE` terbatas admin dan path produk. Metadata policy dicek, tetapi upload nyata belum diuji.
2. **Storage bootstrap:** `0011`, `0013`, dan `0019` dapat melewati setup jika `storage.objects` tidak tersedia. Riwayat migrasi sukses saja tidak membuktikan bucket dan policy ada. `0016` juga mengasumsikan policy dari versi sebelumnya ada jika tabel Storage tersedia. Verifikasi bucket dan policy setelah penerapan.
3. **Cron:** `0018` memeriksa ketersediaan extension, tetapi pemasangan extension atau penjadwalan masih dapat gagal karena hak atau konfigurasi. Job expiry berjalan tiap menit dan mengubah pesanan/stok; job kedua memangkas riwayat job Attention. Konfirmasi izin, pemilik job, zona waktu dan hasil eksekusi di proyek uji. Jika cron tidak tersedia, expiry manual memproses maksimal 100 order per panggilan.
4. **Gambar yatim:** upload dan penyimpanan produk tidak atomik. Cleanup otomatis ditunda karena dapat berlomba dengan penyimpanan lain. Recovery manual di `qa-report.md`; evaluasi sebelum deployment.
5. **Fixture:** SQL regresi melakukan penulisan dan rollback, termasuk ratusan pesanan sintetis dan pengujian expiry. Hanya jalankan di proyek **testing sekali pakai yang kosong**, bukan produksi atau proyek bersama. Bootstrap `local-storage-bootstrap.sql` khusus lokal dan tidak dijalankan pada hosted.
6. **Konfigurasi:** `.env.example` kini dilacak sebagai template tanpa kredensial; `.env*` lainnya tetap diabaikan. Template menetapkan `ATTENTION_ORDERS_ENABLED=false`; nilai dashboard deployment harus diverifikasi terpisah.
7. **Rate limit:** checkout mewajibkan `CHECKOUT_HMAC_SECRET` terpisah, tanpa fallback ke service-role key. Header IP hanya aman jika ingress menimpa header tersebut. Bila tidak ada IP valid, pengguna berbagi satu bucket rate limit.

Pemeriksaan metadata tidak menggantikan pengujian konkuren, Auth admin dan Storage API yang tetap wajib.
