# Panduan desain — Attention 9.0

**Status:** rujukan visual untuk implementasi · **Diperbarui:** 6 Desember 2026  
**Pasangan dokumen:** `PRD_Attention_9.md` menjelaskan keputusan produk, alur, ruang lingkup, dan kriteria penerimaan. Dokumen ini menjelaskan tampilan dan interaksi. Jika ada perbedaan, ikuti PRD untuk alur dan data resmi, lalu empat layar final Stitch untuk komposisi visual.

## 1. Bahan rujukan

| Bahan | Lokasi | Gunakan untuk |
| --- | --- | --- |
| Empat layar final Stitch | `C:\Users\Tana Graha\Downloads\stitch_attention_9.0_landing_page.zip` | Komposisi beranda dan halaman karya, masing-masing desktop 1440 px serta mobile 390 px |
| Aset resmi Attention | `stitch-reference/` | Logo, wordmark, maskot, api kuning, panduan logo, dan palet. Pakai file asli, jangan menggambar ulang |
| Dua tangkapan Instagram Attention | `design-reference/instagram-attention-1.png` dan `design-reference/instagram-attention-2.png` | Suasana cerita, ilustrasi, kontras malam dan cahaya, energi tipografi. Abaikan tampilan browser di sekeliling karya |
| Contoh detail perlombaan Seri X Art | `design-reference/seri-x-art-lomba.png` · https://seri-x-art.ormawaeksekutifpku.com/recruitment/oprec-perlombaan | Inspirasi pemisahan informasi lomba dari beranda. Attention memakai halaman penuh, bukan menyalin pop-up atau tampilannya |
| Contoh cuplikan Angkasa Store | `design-reference/angkasa-store-slider.png` · https://ormawaeksekutifpku.com/ | Inspirasi slider produk dan tombol menuju toko eksternal **hanya jika store jadi**. Jangan menyalin warna atau identitas Angkasa |
| Dokumen desain dari Stitch | `attention_9.0_design_system.md` di dalam ZIP | Rujukan token warna, tipografi, dan suasana. Abaikan instruksi lama tentang Daftar Lomba dan direktori komponen yang tidak ada |

Di dalam ZIP, empat berkas HTML yang menjadi rujukan utama ada pada folder:

1. `attention_9.0_landing_page_desktop_1440px/code.html`
2. `attention_9.0_landing_page_mobile_390px/code.html`
3. `attention_9.0_halaman_kumpulkan_karya_desktop_1440px/code.html`
4. `attention_9.0_halaman_kumpulkan_karya_mobile_390px/code.html`

Dua berkas `alternatif_hero_*` adalah eksplorasi sebelumnya. `konsep_opsional_bagian_store_merchandise_terpisah/code.html` tidak masuk beranda versi awal.

## 2. Arah visual

Kesan yang dicari adalah **memasuki dunia cerita Attention**: malam navy yang dalam, portal kuning hangat, lapisan ilustrasi seperti lembar cerita, logo warna-warni, dan maskot anak berambut biru yang menyambut. Api kecil kuning berfungsi sebagai penunjuk dan aksen pendamping. Desain harus terasa hidup dan khas Attention, tetapi tetap mudah dibaca serta cepat menunjukkan tindakan utama.

Pertahankan energi desain Stitch yang pertama. Perapian berarti mengatur hierarki dan ruang, bukan memudarkan semua warna atau mengganti portal/ilustrasi dengan kartu generik. Jangan menambah galeri tahun lalu.

### Hierarki perhatian

Pada hero: **identitas Attention dan maskot → tagline/informasi acara → Beli Tiket → jalur Kumpulkan Karya**. Pada halaman karya: **judul dan status pendaftaran → langkah singkat → kategori → juknis/form**. Elemen dekoratif tidak boleh lebih kuat daripada tindakan dan informasi tersebut.

## 3. Warna dan tipografi

Lima warna resmi dari aset `07-palet-warna.png`:

| Warna | Kode | Peran utama |
| --- | --- | --- |
| Pink | `#EC369A` | Aksen kategori/ilustrasi |
| Cyan | `#07C0E6` | Aksi sekunder, tautan, atau aksen kategori |
| Hijau | `#5BE550` | Penanda kategori/tahap tertentu |
| Kuning | `#FEB916` | Cahaya portal dan CTA utama tiket |
| Ungu | `#9253C1` | Aksen kategori/ilustrasi |

Token pendukung dari desain Stitch: navy `#0B1228`, permukaan navy muda `#111A38`–`#1E2D5C`, kertas hangat `#FFFBF2`, teks gelap `#141B31`, teks terang `#F8F4EA`. Token ini adalah keputusan antarmuka, bukan tambahan warna resmi brand.

Gunakan aksen cerah dengan tujuan jelas. Hindari lima warna muncul sekaligus pada tiap kartu, garis, dan tombol. Kuning harus tetap menjadi isyarat kuat untuk tiket; cyan membedakan tindakan sekunder. Pastikan tulisan pada bidang cerah atau gelap tetap kontras.

Logo dan tulisan Attention 9.0 memakai **aset gambar resmi**, bukan font yang meniru. Desain Stitch memakai Boogaloo untuk judul UI, Capriola untuk teks isi dan tombol, serta Courier Prime untuk metadata singkat. Itu rujukan gaya; utamakan keterbacaan di HP, khususnya untuk jadwal, tenggat, dan kontak. Hindari monospace kecil untuk paragraf panjang.

## 4. Aset dan perlakuannya

- `01-maskot-utama.png`: maskot anak berambut biru dalam pose biasa.
- `02-maskot-pose-hi.png`: pose menyapa untuk hero. Jangan ubah ekspresi atau kostumnya.
- `03-api-kuning.png`: api kecil pendamping; jangan menggantikannya sebagai maskot utama.
- `04-logo-simbol.png`, `05-logo-teks.png`, `06-logo-latar.png`, `08-tipografi-1.png`, `09-tipografi-2.png`: pilih sesuai latar dan proporsi; jangan meregangkan logo.
- `07-palet-warna.png` dan `10-panduan-logo.png`: rujukan konsistensi, bukan konten yang harus ditampilkan di website.

Gunakan gambar lokal dari `stitch-reference/` untuk implementasi. HTML Stitch berisi gambar base64 dan beberapa URL gambar sementara; jangan jadikan itu sumber aset produksi. Optimalkan ukuran file tanpa merusak detail ilustrasi.

## 5. Beranda `/`

### Desktop

Susunan hero asimetris seperti layar final Stitch: identitas, tagline, informasi acara, dan tombol di kiri; portal serta maskot besar di kanan. Komposisi terasa lapang, dengan cahaya portal sebagai kedalaman, bukan blok gelap yang kosong. Bagian berikutnya mengalir: Tentang → Rangkaian Acara → ringkasan Lomba → Tiket → FAQ/kontak. Beri variasi antara permukaan navy dan kertas hangat agar perjalanan tidak berubah menjadi deretan kartu dengan bobot sama.

### Mobile

Tumpuk logo, portal/maskot, tagline, informasi acara, tombol Beli Tiket, lalu link Kumpulkan Karya. Pertahankan maskot sebagai fokus, tetapi rapatkan jarak vertikal hero agar kedua jalur tindakan cepat terlihat pada HP pendek sekitar 360–390 px. Tombol tiket di header tetap mudah disentuh. Hindari scroll horizontal serta teks yang terpotong oleh ilustrasi.

### Copy dan status

Beranda cukup menjelaskan acara secara singkat. Pendaftaran lomba disebut **ditutup** sekali pada ringkasan lomba; lima kategori tidak perlu menjadi lima kartu panjang di beranda. Tahap acara yang lewat, berlangsung, dan akan datang hanya diberi status sesuai data panitia. Jangan menampilkan tanggal, venue, harga, kuota, atau penampilan yang belum disetujui sebagai fakta.

## 6. Halaman `/kumpulkan-karya`

Halaman ini adalah tujuan khusus yang dapat dibagikan langsung kepada peserta terdaftar. Bagian atas memuat tombol kembali, status pendaftaran ditutup, judul, penjelasan singkat, dan tiga langkah. Lima kategori tampil sebagai kartu/daftar yang mudah dipindai. Setiap kategori punya ruang untuk tenggat, kontak PJ, juknis, dan formulir. Jaga pola warna dan tipografi yang sama dengan beranda, tetapi prioritaskan fungsi membaca dan memilih kategori.

Pada HP, satu kategori per baris. Tautan juknis dan tombol submit harus terpisah dengan label yang jelas. Jika URL belum ada, tampilkan status “Juknis menyusul” atau “Form belum tersedia” tanpa tautan aktif. Jangan munculkan token placeholder teknis pada halaman yang akan dilihat publik.

## 7. Store jika disetujui kemudian

Jangan tampilkan store pada versi awal. Jika panitia menyetujui merchandise, buat bagian ringkas setelah Tiket: slider 3–5 produk yang sudah nyata dengan foto, nama, harga resmi, dan satu tombol **Kunjungi Store** menuju toko eksternal. Pertahankan gaya Attention. Tidak ada keranjang, pembayaran, atau checkout internal. Pada HP, item dapat digeser dan kontrolnya tetap terlihat.

## 8. Interaksi dan motion

- Masuk halaman: cahaya portal muncul lembut; logo dan konten mengikuti tanpa menunda tombol utama.
- Scroll: perpindahan bagian ringan; gerak dekoratif tidak boleh mengganggu pembacaan atau performa HP.
- Tombol dan menu: respons hover/fokus/tekan yang terlihat; menu HP dapat ditutup kembali; FAQ dapat dibuka dan ditutup.
- Maskot: animasi lambai **ditunda**. Gerak melayang sangat halus boleh dipakai jika tidak memperlambat halaman.
- Hormati `prefers-reduced-motion`: pengalaman tetap lengkap dan mudah digunakan tanpa animasi.

Catatan motion, token desain, atau teks seperti “placeholder URL” adalah informasi untuk pembuat web. Jangan menaruh catatan tersebut di footer atau antarmuka publik.

## 9. Pemeriksaan visual sebelum QC selesai

1. Cocokkan empat tampilan final Stitch pada 1440 px dan 390 px, lalu periksa juga 360 px serta tablet.
2. Logo, maskot, dan api kuning menggunakan aset asli dan tidak berubah bentuk.
3. Hero HP masih menampilkan jalur tiket dan jalur peserta dengan cepat pada layar pendek.
4. CTA tiket paling jelas; tombol submit hanya berada pada konteks peserta lomba.
5. Tidak ada kartu, badge, atau outline berulang yang membuat semua informasi terasa sama penting.
6. Tidak ada gambar hilang, teks terlalu kecil, scroll horizontal, atau placeholder teknis yang terlihat sebagai konten final.
7. Store tetap tidak tampak sampai keputusan panitia dibuat.

**Selanjutnya:** gunakan dokumen ini bersama `PRD_Attention_9.md` saat Build. Bila keputusan produk berubah, perbarui PRD dahulu lalu sesuaikan panduan desain dan implementasi.
