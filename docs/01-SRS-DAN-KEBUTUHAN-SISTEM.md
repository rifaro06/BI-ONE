# Analisis Kebutuhan Sistem dan SRS (Revisi Blueprint) — BI ONE

- **Nama Sistem:** BI ONE — Bina Ikhwani One (*One School. One Platform. One Future.*)
- **Cakupan Resmi:** SMP dan SMK Bina Ikhwani Bogor
- **Referensi Utama:** Master Prompt BI ONE, SRS v1.0, Project Plan FWD, Audit Repo Terdahulu, dan `BI_ONE.figcraft`
- **Status Dokumen:** Draf Blueprint Revisi (menyelaraskan cakupan `SMP & SMK` dan fitur Master Prompt)

---

## 1. Tujuan, Ruang Lingkup, dan Batasan

### 1.1 Tujuan
Menyediakan platform web terpadu bagi **SMP dan SMK Bina Ikhwani Bogor** yang mengintegrasikan portal informasi sekolah publik dengan layanan Penerimaan Peserta Didik Baru (PPDB) daring, pengelolaan konten terpusat oleh administrator, serta pembaruan profil mandiri oleh guru.

### 1.2 Ruang Lingkup Produk
1. **Website Publik (SMP & SMK terpisah bila berbeda):**
   - Beranda terpadu (pengantar institusi SMP & SMK, program unggulan, ringkasan berita/agenda/galeri, ajakan daftar PPDB).
   - Profil Sekolah (identitas institusi, sejarah, visi & misi, sambutan pimpinan, serta halaman/tab khusus Profil SMP dan Profil SMK).
   - Program Pendidikan (program unggulan SMP serta program & kompetensi keahlian SMK).
   - Direktori Guru dan Tenaga Kependidikan (filter per jenjang SMP/SMK).
   - Fasilitas Kampus.
   - Kegiatan, Berita, Pengumuman, dan Agenda Sekolah.
   - Galeri Dokumentasi Foto.
   - Halaman Kontak & Lokasi Resmi (beserta informasi kontak PPDB).
2. **Sistem PPDB Daring:**
   - Registrasi akun calon siswa, login/logout, dan manajemen profil akun.
   - Pemilihan jenjang **SMP** atau **SMK** (beserta pilihan kompetensi keahlian jika memilih SMK).
   - Formulir pendaftaran bertahap (biodata siswa, data orang tua/wali, sekolah asal, pilihan jenjang).
   - Unggah dokumen persyaratan secara privat + unggah ulang jika status dokumen "Perlu Perbaikan".
   - Pemantauan status pendaftaran, status verifikasi tiap berkas, pengumuman hasil, riwayat perubahan status, serta cetak/unduh ringkasan bukti pendaftaran pribadi (terautentikasi).
3. **Panel Administrator:**
   - Ringkasan statistik PPDB (total pendaftar, per jenjang SMP/SMK, antrean verifikasi) dan aktivitas terbaru.
   - Pemeriksaan data pendaftar, preview/unduh dokumen privat, verifikasi per dokumen, catatan revisi, serta pembaruan status PPDB dengan pencatatan riwayat.
   - Pengelolaan profil sekolah (SMP & SMK), program/jurusan SMK, data guru (CRUD + penautan akun guru), fasilitas, kegiatan, agenda/event, berita, pengumuman, dan galeri.
4. **Portal Guru:**
   - Login, melihat ringkasan profil, dan memperbarui data profil pribadi (gelar, bidang studi, pendidikan terakhir, biografi singkat, kontak resmi, foto profil).

### 1.3 Batasan (Di Luar Ruang Lingkup)
Sesuai SRS v1.0, Project Plan, dan aturan proyek:
1. Bukan aplikasi mobile native (dikembangkan sebagai web responsif).
2. Tidak mencakup SIAKAD/LMS: pengelolaan nilai rapor akademik siswa berjalan, absensi harian, SPP/keuangan sekolah, maupun jadwal pelajaran.
3. Tidak menyediakan pembayaran biaya pendaftaran PPDB secara daring (payment gateway).
4. Seleksi dan verifikasi PPDB dilakukan manual oleh panitia/admin, bukan seleksi otomatis berbasis nilai.
5. Galeri hanya mendukung gambar (tanpa video streaming/live streaming).
6. Tidak mencakup jenjang SMA.

---

## 2. Aktor Sistem dan Daftar Fitur per Role

| Aktor | Karakteristik & Autentikasi | Daftar Fitur Utama |
|---|---|---|
| **Pengunjung** | Pengguna umum tanpa login | Melihat beranda, profil sekolah (SMP & SMK), program pendidikan & jurusan SMK, direktori guru, fasilitas, kegiatan, berita, pengumuman, agenda, galeri, informasi PPDB, dan halaman kontak. |
| **Calon Siswa** | Registrasi mandiri + login (`role: student`) | Registrasi akun, login/logout, mengisi/menyimpan draf formulir PPDB (SMP atau SMK), mengunggah & mengganti berkas persyaratan, melihat ringkasan dashboard PPDB, memantau status verifikasi per berkas & riwayat status, melihat pengumuman seleksi, mengunduh ringkasan pendaftaran pribadi, mengelola profil akun. |
| **Admin** | Akun disiapkan sekolah/seeder aman (`role: admin`) | Login/logout, melihat dashboard overview, mengelola daftar pendaftaran & filter jenjang/status, memeriksa detail & dokumen privat calon siswa, memverifikasi per dokumen + catatan revisi, memperbarui status pendaftaran (tercatat di riwayat), mengelola profil SMP & SMK, jurusan SMK, data guru, berita, pengumuman, kegiatan, agenda, galeri, dan fasilitas. |
| **Guru** | Akun disiapkan admin (`role: teacher`) | Login/logout, melihat dashboard guru, memperbarui profil pribadi dan foto profil sendiri (tidak dapat mengubah data guru lain, konten sekolah lain, maupun data PPDB). |

*(Catatan rekomendasi: jika sekolah ingin memisahkan petugas PPDB dan admin konten/humas seperti pada repo terdahulu, sistem RBAC cukup disiapkan agar mudah menambah sub-role atau permission, namun untuk blueprint awal diselaraskan ke 4 role pada SRS & Master Prompt).*

---

## 3. Kebutuhan Fungsional (`BIONE01`–`BIONE16`)

| ID | Aktor | Deskripsi Kebutuhan | Prioritas | Sumber |
|---|---|---|---|---|
| `BIONE01` | Pengunjung | Melihat informasi publik: beranda, profil SMP & SMK, program pendidikan/jurusan SMK, direktori guru, fasilitas, kegiatan, agenda, berita, pengumuman, galeri, info PPDB, dan kontak. | Tinggi | Master Prompt, SRS `BIONE01` |
| `BIONE02` | Calon Siswa | Melakukan registrasi akun baru menggunakan nama lengkap, email unik, nomor WhatsApp/kontak, dan password (ter-hash). | Tinggi | SRS `BIONE02`, Figcraft |
| `BIONE03` | Pengunjung / Terdaftar | Melakukan login sesuai peran dan logout (mengakhiri sesi/token). | Tinggi | SRS `BIONE06`–`07` |
| `BIONE04` | Calon Siswa | Mengisi formulir pendaftaran PPDB dengan pilihan jenjang **SMP** atau **SMK** (wajib pilih kompetensi keahlian jika SMK) serta memperoleh nomor pendaftaran unik (`PPDB-YYYY-XXXX`). | Tinggi | Master Prompt, SRS `BIONE03` |
| `BIONE05` | Calon Siswa | Mengunggah dokumen persyaratan PPDB (PDF/JPG/PNG maks. 2 MB per berkas) dan mengunggah ulang berkas yang berstatus "Perlu Perbaikan". | Tinggi | SRS `BIONE04`, Figcraft |
| `BIONE06` | Calon Siswa | Memantau status pendaftaran terkini, status verifikasi per dokumen, catatan admin, dan riwayat perubahan status pendaftaran miliknya sendiri. | Tinggi | SRS `BIONE05`, Master Prompt |
| `BIONE07` | Calon Siswa | Melihat profil akun pribadi dan mengunduh/mencetak ringkasan bukti pendaftaran PPDB miliknya. | Sedang | Figcraft, Repo Lama (`cetak_kartu`) |
| `BIONE08` | Guru | Mengakses dashboard guru dan memperbarui informasi profil pribadi miliknya sendiri (biodata singkat, bidang ajar, pendidikan, foto). | Sedang | SRS `BIONE08`, Master Prompt |
| `BIONE09` | Admin | Melihat ringkasan statistik pendaftar (total, SMP, SMK, menunggu verifikasi, perlu perbaikan, diterima) dan memfilter daftar pendaftar. | Tinggi | SRS `BIONE09`, Figcraft |
| `BIONE10` | Admin | Memeriksa detail data pendaftar serta melihat/memverifikasi setiap dokumen persyaratan (Valid / Perlu Perbaikan) beserta catatan revisi. | Tinggi | SRS `BIONE09`, Figcraft |
| `BIONE11` | Admin | Memperbarui status seleksi pendaftaran (`Menunggu Verifikasi`, `Perlu Perbaikan`, `Sedang Diproses`, `Diterima`, `Ditolak`) dan mencatatnya otomatis ke riwayat status. | Tinggi | SRS `BIONE10`, Master Prompt |
| `BIONE12` | Admin | Mengelola (tambah, ubah, hapus) data guru beserta tautan akun login guru jika diperlukan. | Tinggi | SRS `BIONE11`, Master Prompt |
| `BIONE13` | Admin | Mengelola kegiatan sekolah dan galeri dokumentasi foto berdasarkan kategori dan tanggal. | Sedang | SRS `BIONE12`, Master Prompt |
| `BIONE14` | Admin | Mengelola event/agenda sekolah (judul, lokasi, tanggal mulai/selesai, status). | Sedang | SRS `BIONE13`, Master Prompt |
| `BIONE15` | Admin | Mengelola berita dan pengumuman resmi (termasuk status Draf / Terbit). | Tinggi | SRS `BIONE14`, Master Prompt |
| `BIONE16` | Admin | Mengelola profil sekolah (SMP & SMK terpisah), program/kompetensi keahlian SMK, dan fasilitas sekolah. | Sedang | SRS `BIONE15`, Master Prompt |

---

## 4. Kebutuhan Nonfungsional (`SRS-BIONE-NF01`–`NF08`)

| Kode | Aspek | Spesifikasi Target |
|---|---|---|
| `SRS-BIONE-NF01` | Ketersediaan | Aplikasi web dirancang beroperasi 24/7 (di luar jadwal pemeliharaan). |
| `SRS-BIONE-NF02` | Keandalan | Proses transaksi data penting (submit PPDB, update status + catat riwayat) memakai database transaction agar tidak terjadi data parsial. |
| `SRS-BIONE-NF03` | Portabilitas & Responsivitas | Berjalan lancar di Chrome, Edge, Firefox terbaru pada desktop (`>=1280px`), tablet (`768px–1023px`), dan mobile (`360px–430px`). |
| `SRS-BIONE-NF04` | Kinerja | Waktu muat awal halaman dan respons API standar <= 5 detik pada koneksi normal; daftar panjang (berita, galeri, pendaftar, guru) memakai paginasi. |
| `SRS-BIONE-NF05` | Keamanan & Privasi | Autentikasi berbasis hash (`bcrypt`/`argon2`), otorisasi server-side berbasis role & kepemilikan (anti-IDOR), dokumen PPDB disimpan di storage **privat** (bukan `public`), validasi MIME & ukuran file upload, proteksi XSS/SQLi/CSRF. |
| `SRS-BIONE-NF06` | Aksesibilitas | Bahasa Indonesia konsisten, struktur HTML semantik, label input jelas, kontras warna memadai (WCAG AA sebagai acuan), navigasi keyboard, dan `alt text` pada gambar. |
| `SRS-BIONE-NF07` | Kemudahan Pemeliharaan | Pemisahan bersih Frontend SPA (React) dan Backend REST API (Laravel) dengan kontrak API tertulis dan struktur modular. |
| `SRS-BIONE-NF08` | Keakuratan Konten | Tidak memublikasikan data sekolah fiktif; data berstatus belum terverifikasi ditandai jelas di internal dan dikelola melalui CMS/seeder aman. |

---

## 5. Aturan Bisnis Utama

1. Pengunjung dapat membaca seluruh konten publik tanpa login.
2. Layanan formulir PPDB, unggah berkas, dan pemantauan status pendaftaran hanya dapat diakses oleh calon siswa yang sudah login dan hanya untuk data pendaftarannya sendiri.
3. Pendaftaran PPDB hanya tersedia untuk jenjang **SMP** dan **SMK** (pilihan kompetensi keahlian wajib diisi jika memilih **SMK**).
4. Verifikasi berkas dan penentuan status seleksi dilakukan oleh **Admin**, bukan otomatis. Setiap perubahan status wajib mencatat aktor pengubah, status lama, status baru, catatan, dan waktu di `registration_status_histories`.
5. Sistem tidak memproses pembayaran biaya pendaftaran secara daring.
6. Konten sekolah (profil, program/jurusan, fasilitas, berita, pengumuman, kegiatan, agenda, galeri, daftar guru) dikelola oleh **Admin**.
7. **Guru** hanya berhak memperbarui profil pribadinya sendiri.
