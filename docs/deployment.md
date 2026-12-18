# Supabase Attention — migrasi diterapkan, belum siap produksi

Target CLI terverifikasi: `Attention DB`, `xvfzngjxmdldbhqsfjdo`, Singapura. Pemilik mengonfirmasi bahwa ini database utama Attention; jangan jalankan tes yang menulis data di sini.

Pemilik menyetujui `0001`–`0011` serta `0013`–`0022`. Dry-run menampilkan 21 migrasi tersebut dan CLI melaporkan penerapan selesai; riwayat lokal dan remote cocok. `0012` tidak diterapkan. Service-role key lokal kemudian berhasil mengakses Data API tanpa menampilkan key.

Sebuah service-role key pernah terpapar dalam percakapan. Pemilik harus memastikan key tersebut telah dicabut atau dirotasi sebelum produksi. Jangan melakukan rotasi secara otomatis: tindakan itu dapat memengaruhi integrasi dan sesi lain.

## Batas dan persetujuan

Jangan menjalankan migrasi remote, membuat proyek remote, mengaktifkan transaksi, atau deploy tanpa persetujuan eksplisit. Jangan mengirim password database, access token, atau secret key ke percakapan, Git, screenshot, atau log. Proyek uji sekali pakai harus terpisah dari proyek produksi Attention dan sepenuhnya terpisah dari Karsa.

## Sebelum memilih tujuan

1. Pemilik menyiapkan sendiri proyek **uji sekali pakai** yang kosong. Jangan gunakan proyek existing yang memiliki pelanggan, produk, order, bucket atau job.
2. Pemilik memeriksa nama proyek, organisasi, environment, region dan **project reference** pada dashboard. Nama `attention-9` saja tidak membuktikan identitas. Jangan kirim secret; project reference bukan password.
3. Pastikan `private` tidak tercantum sebagai exposed schema. Periksa Auth, Storage, ketersediaan `pgcrypto`, `pg_trgm` dan `pg_cron`, serta akses role migrasi. Matikan pendaftaran publik jika tidak diperlukan.
4. Sebelum koneksi atau dry-run remote, tampilkan project reference hasil verifikasi kepada pengguna. Bandingkan referensi dashboard, URL Supabase dan target CLI. Jika berbeda atau meragukan, berhenti.
5. Siapkan daftar migrasi lokal `0001`–`0011`, `0013`–`0021`, tanpa seed. `0012` sengaja tidak ada. Catat bahwa `0018` membuat dua job cron dan `0019` membuat bucket publik.
6. Setelah target disetujui, gunakan CLI versi yang tersedia dan periksa `--help` versinya. Jalankan pemeriksaan riwayat dan dry-run **read-only**, lalu tampilkan daftar pending dan efek samping untuk persetujuan terpisah sebelum apply. Jangan gunakan `--yes`, `SUPABASE_YES`, `--include-seed`, atau `--include-roles`. Jangan repair history atau reset database sebagai jalan pintas.

Rujukan CLI saat audit: `supabase migration list --remote=<project-ref>` dan `supabase db push --remote=<project-ref> --dry-run`. Sintaks bergantung versi CLI yang terpasang; belum diuji pada mesin ini. Dry-run tidak menggantikan verifikasi target dan persetujuan apply.

## Environment aplikasi

Pemilik menyalin `.env.example` ke `.env.local` pada mesin sendiri dan mengisi nilai melalui editor lokal. Jangan cetak isi file. Restart proses aplikasi setelah mengubah environment. Untuk production build, set nilai `NEXT_PUBLIC_*` sebelum build dan build ulang setelah nilainya berubah.

| Variabel | Kebutuhan |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Attention; dibutuhkan untuk katalog, Auth dan Storage. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Key publik proyek Attention. `NEXT_PUBLIC_SUPABASE_ANON_KEY` didukung sebagai fallback legacy, tidak perlu diisi bersamaan. |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret server-only untuk checkout ketika kelak diaktifkan; jangan masukkan ke `NEXT_PUBLIC_*`. Kosongkan selama belum diperlukan. |
| `ATTENTION_ORDERS_ENABLED` | Tetap `false`. Mengubah ke `true` memerlukan persetujuan dan kesiapan terpisah. |
| `CHECKOUT_TRUSTED_IP_HEADER` | Opsional; nama header IP yang ditimpa ingress tepercaya. Kosong saat koneksi langsung; Vercel pakai `x-vercel-forwarded-for`. |
| `ADMIN_WHATSAPP_NUMBER` | Opsional, nomor resmi panitia untuk tautan bantuan. |
| `NEXT_PUBLIC_TICKET_URL` | Opsional, URL resmi tiket. Kosong menampilkan status belum tersedia. |
| `CHECKOUT_HMAC_SECRET` | Wajib diisi di produksi — jangan fallback ke service-role key. Gunakan HMAC secret terpisah 32+ karakter. |
| `CHECKOUT_TRUSTED_IP_HEADER` | Opsional; nama header IP yang ditimpa ingress tepercaya. Kosong saat koneksi langsung; Vercel pakai `x-vercel-forwarded-for`. |

## Admin Attention setelah migrasi disetujui

Pemilik menggunakan Dashboard Auth proyek Attention yang sudah diverifikasi untuk mengundang atau membuat akun panitia. Jangan membuat akun melalui aplikasi publik. Setelah pengguna ada, operator berwenang menambahkan **UUID Auth pengguna tersebut**, bukan email atau metadata, ke `public.admin_users` melalui kanal administrasi database yang aman. Nama panitia harus 2–80 karakter. Verifikasi UUID dan proyek sebelum menyimpan.

Contoh pernyataan untuk SQL Editor proyek yang telah diverifikasi, dengan nilai diisi operator secara lokal:

```sql
insert into public.admin_users (user_id, name)
values ('UUID-PENGGUNA-ATTENTION', 'Nama Panitia');
```

Contoh tersebut adalah template, bukan perintah yang dijalankan di sini. Uji akun biasa tidak dapat mengakses dashboard/RPC admin; uji penghapusan akses dengan mencabut baris admin oleh operator setelah pengujian. Tidak ada password di SQL atau percakapan.

## Pengujian setelah persetujuan terpisah

Ikuti matriks `qa-report.md`. Fixture adalah data sintetis rollback, bukan seed produksi. Jangan gunakan `supabase/tests/local-storage-bootstrap.sql` pada hosted. Uji Storage menggunakan API sebenarnya selain SQL metadata. Pertahankan transaksi aplikasi `false` selama semua pengujian; pengujian RPC checkout dengan kredensial yang sesuai hanya pada project uji sekali pakai dan dengan persetujuan yang mencakup penulisan data uji.
