# PRD — Website Attention 9.0

**Status:** acuan implementasi awal · **Diperbarui:** 6 Desember 2026  
**Pemilik produk:** panitia Attention 9.0 / IKAMASI  
**Pelaksana web:** Tana melalui OpenCode · **Reviewer:** Tana dan Codex

**Rujukan visual dan aset:** `DESIGN.md`. PRD ini menjadi acuan keputusan produk; panduan desain menjelaskan penerapan visualnya.

## 1. Keputusan inti

Website Attention 9.0 adalah pusat informasi acara dengan dua tindakan utama: membeli tiket dan mengumpulkan karya bagi peserta lomba yang **sudah terdaftar**. Website tidak mengelola pembayaran, tiket, atau berkas lomba sendiri.

| Kebutuhan pengunjung | Tujuan |
| --- | --- |
| Melihat informasi acara | Beranda `/` |
| Membeli tiket | Halaman tiket **Attention 9.0** di Floevent, melalui tautan eksternal resmi |
| Membaca panduan dan mengumpulkan karya | Halaman `/kumpulkan-karya`, lalu juknis dan formulir eksternal sesuai kategori |

Pendaftaran lomba telah ditutup. Galeri tahun lalu tidak masuk versi awal. Store masih rencana; konsepnya disimpan sebagai opsi dan tidak ditampilkan sampai panitia mengonfirmasi produk, harga, serta tautan toko.

## 2. Masalah dan tujuan

Calon pengunjung perlu segera memahami apa itu Attention, kapan dan di mana acara berlangsung setelah informasi final tersedia, serta cara membeli tiket. Peserta lomba yang telah mendaftar perlu menemukan kategori, juknis, tenggat, kontak penanggung jawab, dan formulir pengumpulan tanpa melewati informasi tiket yang panjang. Panitia perlu bisa mengganti data resmi dari satu tempat tanpa mengubah banyak komponen.

**Tujuan versi awal:**

1. Menampilkan identitas visual Attention 9.0 secara kuat dan tetap nyaman digunakan pada HP serta desktop.
2. Membuat jalur tiket dan jalur pengumpulan karya jelas sejak bagian atas beranda.
3. Mengarahkan transaksi tiket ke Floevent dan pengumpulan karya ke formulir milik panitia.
4. Memungkinkan data yang belum final disimpan sebagai placeholder aman dan diisi menjelang peluncuran.

**Ukuran keberhasilan saat QC:** pengunjung dapat mencapai tautan tiket dari tombol utama beranda; peserta terdaftar dapat mencapai halaman karya dari beranda dan menemukan kategori yang benar; seluruh tombol aktif memiliki tujuan benar; tidak ada tautan rusak, informasi rekaan, atau scroll horizontal pada ukuran layar yang diuji.

## 3. Pengguna dan alur

### A. Calon pembeli tiket

1. Membuka beranda dan melihat identitas Attention, informasi acara yang sudah dikonfirmasi, serta tombol **Beli Tiket**.
2. Menekan tombol tersebut dan berpindah langsung ke halaman tiket Attention 9.0 di Floevent.
3. Pemilihan tiket, pembayaran, penerbitan tiket, dan dukungan transaksi berlangsung di Floevent.

### B. Peserta lomba yang sudah terdaftar

1. Membuka beranda atau tautan langsung `/kumpulkan-karya`.
2. Melihat keterangan bahwa pendaftaran telah ditutup dan halaman ini untuk peserta terdaftar.
3. Memilih kategori lomba, membaca juknis serta tenggat yang sudah dikonfirmasi, lalu membuka formulir pengumpulan yang sesuai.
4. Pengiriman berkas dan bukti penerimaan ditangani oleh formulir/panitia, bukan website Attention.

### C. Panitia

Mengisi atau memperbarui informasi acara, tiket, juknis, tenggat, kontak, dan tautan formulir pada satu sumber data konten. Perubahan konten yang belum ada konfirmasi tidak boleh diterbitkan sebagai fakta.

## 4. Ruang lingkup versi awal

### Beranda `/`

- **Navigasi:** logo; tautan bagian Tentang, Rangkaian Acara, Lomba, Tiket, FAQ; tombol Beli Tiket. Pada HP tersedia menu yang bisa dibuka dan ditutup.
- **Hero:** logo/wordmark resmi Attention 9.0, maskot anak berambut biru, tagline **“Mekarkeun Jiwa, Ngasah Karya”**, informasi acara yang sudah final, tombol utama Beli Tiket, dan jalur sekunder **“Sudah terdaftar lomba? Kumpulkan karya”**.
- **Tentang:** pengantar singkat Attention sebagai acara tahunan IKAMASI. Hindari paragraf promosi yang berulang.
- **Rangkaian acara:** tahapan ringkas dengan status yang sesuai data panitia. Kegiatan yang sudah lewat tidak boleh tampak masih menerima pendaftaran. Jangan mengunci status “sedang berlangsung” tanpa tanggal yang telah dikonfirmasi.
- **Ringkasan lomba:** keterangan pendaftaran ditutup, lima nama kategori, dan satu tombol menuju `/kumpulkan-karya`. Rincian setiap kategori berada di halaman karya.
- **Tiket:** ajakan singkat dan tombol menuju URL acara di Floevent. Harga, kuota, atau benefit hanya ditampilkan bila sudah terverifikasi.
- **FAQ dan kontak:** pertanyaan praktis seputar tiket, status pendaftaran, pengumpulan karya, dan lokasi; tautan Instagram `@attention_ikamasi`; kontak resmi setelah diberikan panitia.

### Halaman `/kumpulkan-karya`

- Navigasi balik ke beranda dan judul halaman yang jelas.
- Penanda **“Pendaftaran lomba sudah ditutup”** dan penjelasan untuk peserta yang telah terdaftar.
- Tiga langkah singkat: pilih kategori → baca juknis/tenggat → buka formulir.
- Lima kategori: **Esai, Poster, Video Kreatif, Solo Vokal, Band**.
- Tiap kategori menyediakan nama, tenggat, kontak PJ, tautan juknis, dan tombol Kumpulkan Karya. Elemen yang datanya belum tersedia tidak boleh menjadi tautan aktif.
- Halaman dapat dibuka lewat URL langsung dan mudah dibagikan panitia kepada peserta.

### Di luar ruang lingkup versi awal

Pendaftaran lomba baru, akun pengguna, unggah berkas internal, database peserta, integrasi API Floevent, sistem pembayaran/checkout sendiri, penerbitan e-tiket, galeri acara lama, dan store aktif.

## 5. Store sebagai opsi berikutnya

Jika panitia memutuskan merchandise dijual, tambahkan cuplikan store **setelah bagian tiket**: slider sederhana berisi 3–5 produk yang sudah nyata, masing-masing dengan foto, nama, dan harga resmi, serta satu tombol **Kunjungi Store** menuju toko eksternal. Tidak ada keranjang dan checkout di website Attention. Sebelum keputusan panitia, menu dan bagian store tidak tampil pada versi publik.

## 6. Konten dan placeholder

Pusatkan konten pada satu berkas, misalnya `src/content/attention.ts`. Nilai yang belum tersedia disimpan sebagai `null` atau status eksplisit, bukan URL dalam kurung siku yang bisa diklik.

| Data | Status awal | Perilaku antarmuka |
| --- | --- | --- |
| URL tiket Attention di Floevent | Menunggu panitia | Tombol tiket tidak menavigasi; tampilkan “Tautan tiket belum tersedia” |
| Form pengumpulan per kategori | Menunggu panitia | Tombol kategori tidak menavigasi; tampilkan “Form belum tersedia” |
| Juknis per kategori | Menunggu panitia | Tautan juknis tidak aktif; tampilkan “Juknis menyusul” |
| Tenggat dan kontak PJ per kategori | Menunggu panitia | Tampilkan “Menunggu konfirmasi panitia” secukupnya |
| Tanggal, waktu, lokasi acara | Menunggu konfirmasi final | Jangan tampilkan tanggal/lokasi yang belum disetujui sebagai fakta |
| Harga, kuota, benefit tiket | Menunggu panitia/Floevent | Sembunyikan rincian yang belum pasti; jangan membuat nominal contoh |
| Kontak resmi acara | Menunggu panitia | Hindari nomor atau alamat rekaan |

Pada mockup, placeholder boleh terlihat sebagai penanda kerja. Pada website publik, gunakan kalimat yang wajar atau sembunyikan bagian yang belum siap. Jangan menerbitkan token seperti `[FORM_ESAI]`, `[URL_HALAMAN_TIKET_ATTENTION_DI_FLOEVENT]`, atau link yang menuju halaman kosong.

## 7. Desain dan pengalaman pengguna

- Acuan utama: **empat layar final** di ZIP Stitch: beranda desktop/mobile dan halaman kumpulkan karya desktop/mobile. Dua alternatif hero hanya referensi proses; konsep store terpisah.
- Pertahankan suasana cerita Attention: navy gelap, portal hangat, lapisan ilustrasi, logo resmi, maskot utama berambut biru, dan api kuning sebagai elemen pendamping. Jangan menggambar ulang maskot.
- Warna resmi: pink `#EC369A`, cyan `#07C0E6`, hijau `#5BE550`, kuning `#FEB916`, ungu `#9253C1`. Gunakan warna secara terarah agar tombol tiket tetap paling jelas.
- Pada HP, atur tinggi hero agar tombol tiket dan jalur peserta lomba cepat terlihat. Pertahankan maskot sebagai fokus tanpa menutup teks. Hindari deretan kartu dan placeholder berulang di beranda.
- Rancang untuk lebar 360 px, 390 px, tablet, dan desktop 1440 px. Tidak boleh ada scroll horizontal. Teks, kontras, fokus keyboard, label tautan, dan target sentuh harus nyaman dipakai.
- Motion awal cukup ringan: kemunculan portal, transisi bagian, dan respons tombol. Animasi lambai maskot ditunda. Hormati preferensi **reduced motion**.

## 8. Ketentuan teknis

- Bangun dengan **Next.js + TypeScript** di workspace saat ini. Target hosting ketika siap adalah Vercel; tidak diperlukan VPS atau backend khusus untuk versi awal.
- Gunakan berkas gambar asli dari `stitch-reference`; jangan menjadikan gambar base64 panjang dan URL gambar sementara dari HTML Stitch sebagai aset produksi.
- Halaman tiket, formulir, dan juknis adalah tautan eksternal. Gunakan URL acara/form yang benar setelah diberikan panitia.
- Ekspor HTML Stitch adalah referensi tampilan, bukan proyek aplikasi siap pakai. Dokumen desain dalam ZIP masih menyebut **Daftar Lomba** dan direktori komponen yang tidak tersedia; keputusan dalam PRD ini mengunggulinya.
- Jangan deploy sebelum informasi, tautan, dan hasil QC versi publik diperiksa.

## 9. Kriteria penerimaan QC lokal

1. `npm run build` berhasil dan kedua rute bisa dibuka langsung.
2. Beranda dan halaman karya nyaman pada 360 px, 390 px, tablet, dan 1440 px; tidak ada elemen tertutup atau scroll horizontal.
3. Menu HP, tautan bagian, FAQ, navigasi balik, dan semua tombol yang aktif berfungsi.
4. Bila URL belum tersedia, tombol terkait tidak membuka halaman salah. Bila URL terisi, tombol menuju tujuan eksternal yang sesuai.
5. Tidak ada tombol Daftar Lomba, galeri, store aktif, checkout internal, atau klaim tanggal/harga yang belum diverifikasi.
6. Logo dan maskot asli termuat; halaman tetap mudah dibaca saat animasi dinonaktifkan.
7. Pelaksana menyerahkan cara menjalankan lokal, ringkasan hasil QC, dan daftar data panitia yang masih kosong. Peluncuran publik adalah langkah terpisah.

## 10. Data yang diminta dari panitia

- URL halaman tiket Attention 9.0 di Floevent.
- Form pengumpulan untuk lima kategori, atau konfirmasi jika beberapa kategori memakai formulir yang sama.
- Juknis, tenggat, serta kontak PJ tiap kategori.
- Tanggal, waktu, lokasi, rangkaian, harga/benefit tiket, dan kontak resmi yang sudah final.
- Keputusan apakah store benar-benar dibuka; jika ya, foto/nama/harga produk dan URL toko eksternal.

**Langkah berikutnya:** mulai Build berdasarkan PRD ini dengan data sementara yang aman, lalu lakukan QC lokal sebelum meminta data final panitia untuk publikasi.
