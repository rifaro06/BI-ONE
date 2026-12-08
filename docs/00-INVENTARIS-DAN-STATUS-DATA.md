# Inventaris Bahan dan Status Data — BI ONE

- **Proyek:** BI ONE — Bina Ikhwani One (*One School. One Platform. One Future.*)
- **Cakupan Resmi:** SMP dan SMK Bina Ikhwani Bogor
- **Status Dokumen:** Draf Blueprint Tahap 01 (untuk tinjauan Project Manager)

---

## 1. Inventaris Sumber yang Tersedia

| No | Sumber | Lokasi / Identitas | Isi Utama yang Diperoleh | Catatan Status |
|---|---|---|---|---|
| 1 | Master Prompt Proyek BI ONE | Arahan langsung Project Manager | Visi, cakupan resmi SMP & SMK, 4 role (`Pengunjung`, `Calon Siswa`, `Admin`, `Guru`), daftar fitur, arah desain, 8 tahapan kerja (00–07), kendali workspace terpadu | **Terverifikasi** (Acuan Utama) |
| 2 | Repository Utama (`BI-ONE`) | `https://github.com/rifaro06/BI-ONE` (`main`, commit lokal `43d7b69`) | `CONTRIBUTING.md`, `PANDUAN_PENGEMBANGAN.md` | **Terverifikasi** |
| 3 | Repository Terdahulu (`smp-smk-bina-ikhwani`) | `https://github.com/rifaro06/smp-smk-bina-ikhwani` (commit `3c283e2`) | Struktur Laravel 13.8 + Blade + Bootstrap 5; migrasi awal (`profiles`, `teachers`, `majors`, `posts`, `ppdb_registrations`, `news`, `galleries`, `users.role`); `ProfileSeeder.php`, `MajorSeeder.php`, 3 aset gambar (`logo-sekolah.png`, `sambutan.png`, `sekolah-1.png`) | **Referensi Lama** (Perlu Audit & Perbaikan) |
| 4 | Dokumen SRS v1.0 | `SRS BI ONE` (November 2026, 38 halaman) | Stack (`React JS`, `Tailwind CSS`, `Laravel REST API`, `MySQL` min. 11 tabel), 4 aktor, `BIONE01`–`BIONE15`, `SRS-BIONE-NF01`–`NF07`, 15 Use Case (`UC01`–`UC15`), Activity Diagram, ERD 11 tabel | **Referensi Utama Teknis** (Mengandung konflik jenjang `SMP & SMA`) |
| 5 | Dokumen Project Plan | `Project Plan FWD - Final Project` (8 halaman) | Rencana 10 tahap dalam 4 minggu, daftar teknologi (`VS Code`, `GitHub`, `Laravel`, `React JS`, `Tailwind CSS`, `MySQL`, `Figma`, `Postman`, `XAMPP`), ringkasan 11 tabel | **Referensi Utama Jadwal & Stack** (Mengandung konflik jenjang `SMP & SMA`) |
| 6 | File Desain (`BI_ONE.figcraft`) | Ekspor desain Figma (`4.7 MB`, 9 halaman, 40+ frame) | Design System (`#0284C7`, `#075985`, `#E0F2FE`, `#10B981`, `#047857`, `#0F172A`, `#475569`, `#F8FAFC`, font `Inter`), layar Publik, PPDB 7 langkah, Login, Dashboard Siswa, Admin, Guru, dan Mobile `390px` | **Referensi Desain UI/UX** (Mengandung teks mockup `SMP & SMA` & data contoh) |
| 7 | Lingkungan Runtime Lokal | Mesin pengembangan (`C:\xampp` + CLI global) | `PHP 8.2.12`, `Composer 2.8.9`, `Node.js v22.12.0`, `npm 10.9.0`, `MariaDB 10.4.32` | **Terverifikasi** |

---

## 2. Klasifikasi Fakta, Konflik, dan Status Verifikasi

### A. Perbedaan Antar Sumber (Konflik Penting)

| Topik | Pada Master Prompt & Repo Lama (`smp-smk-bina-ikhwani`) | Pada SRS v1.0, Project Plan, & `BI_ONE.figcraft` | Keputusan / Rekomendasi Blueprint |
|---|---|---|---|
| **Jenjang Pendidikan** | **SMP dan SMK Bina Ikhwani Bogor** (`ProfileSeeder.php`, `MajorSeeder.php`, Master Prompt Bagian 1 & Koreksi #5) | Tertulis **SMP dan SMA** (`SMA Bina Ikhwani`, peminatan Sains & Teknologi / Sosial) | **Pakai SMP dan SMK Bina Ikhwani Bogor** sesuai ketetapan resmi Project Manager. Seluruh referensi `SMA` di SRS, ERD (`school_level`), API, dan UI diganti ke `SMK`. |
| **Identitas & Data Sekolah** | `SMP BINA IKHWANI BOGOR` (NPSN `20270943`), `SMKS BINA IKHWANI DRAMAGA` (NPSN `69756305`), `Jl. Cibeureum Petir, Kp. Cereme RT 01/RW 03, Sinarsari, Kec. Dramaga, Kab. Bogor 16680`, Kepsek `Cecep Supriadi`, Telp `0877-3057-4913` / `0857-8085-0310`, Jurusan `BDP` & `OTKP` | Mockup: `20238910` (SMP) & `20238922` (SMA), `Jl. KH. Sholeh Iskandar No. 88, Kota Bogor`, `+62 812-3456-7890`, `info@binaikhwani.sch.id`, `Akreditasi A`, `1,200+ Siswa`, nama guru mockup (`Drs. H. Ahmad Fauzi, M.Pd.`, dll.) | Data pada `BI_ONE.figcraft`/SRS diklasifikasikan sebagai **Mockup/Asumsi Desain** (tidak boleh dipublikasikan). Data dari `ProfileSeeder.php` & `MajorSeeder.php` diklasifikasikan sebagai **Referensi Lama — Membutuhkan Konfirmasi** resmi sebelum publikasi final. |
| **Cakupan Halaman Publik** | Master Prompt: Beranda, Profil sekolah, Profil SMP & SMK, Program pendidikan, Guru, Fasilitas, Kegiatan, Berita, Agenda, Galeri, Kontak | SRS v1.0 & Figcraft: Beranda, Profil Sekolah, Program, Berita & Pengumuman, Detail Berita, Agenda Kegiatan, Galeri, Fasilitas, Data Guru (Kontak tampil di footer & profil) | Seluruh halaman pada Master Prompt dimasukkan ke Sitemap, termasuk halaman **Kontak** dan pemisahan **Profil SMP & SMK** serta **Program SMP & SMK**. |
| **Dokumen Persyaratan PPDB** | Repo lama: `KK` dan `Ijazah` (`2 MB`, PDF/JPG/PNG) | Figcraft: `KK`, `Akta Kelahiran`, `Rapor 2 Semester Terakhir` (atau `Sem. 1-5`), `Pas Foto 3x4`, `Sertifikat Prestasi` (opsional) | **Rekomendasi Sementara:** dukung skema dokumen fleksibel per jenjang melalui tabel `registration_documents` (`kk`, `akta_kelahiran`, `ijazah_skl`, `rapor`, `pas_foto`, `sertifikat_prestasi`), dan tandai daftar wajibnya sebagai **Membutuhkan Konfirmasi Sekolah**. |
| **Versi Laravel vs PHP Lokal** | Repo lama memakai `laravel/framework: ^13.8` (`php: ^8.3`) | SRS/Project Plan menyebut Laravel REST API + React JS + MySQL | Lingkungan lokal memakai **PHP `8.2.12`** dan **MariaDB `10.4.32`**. Gunakan **Laravel 11.x / 12.x** (`PHP >= 8.2`) agar langsung berjalan tanpa upgrade PHP sistem. |

### B. Tabel Klasifikasi Status Data Sekolah & Sistem

| Kategori Data | Status | Rincian & Tindakan di Blueprint |
|---|---|---|
| Cakupan jenjang resmi (`SMP` dan `SMK`) | **Terverifikasi** | Dikunci di seluruh skema DB, API, dan UI. |
| Struktur 4 aktor & hak akses dasar (`Pengunjung`, `Calon Siswa`, `Admin`, `Guru`) | **Terverifikasi** | Dikunci sesuai Master Prompt dan SRS v1.0. |
| Palet warna & tipografi UI (`BI_ONE.figcraft`) | **Terverifikasi (Desain)** | Dipakai sebagai dasar Design System dengan penyelarasan arah desain Master Prompt. |
| Nama resmi sekolah, NPSN, alamat Dramaga, kontak, kepala sekolah, akreditasi, visi-misi dari `ProfileSeeder.php` | **Referensi Lama** (`Membutuhkan Konfirmasi`) | Disimpan sebagai data referensi pengembangan dengan label status verifikasi, tidak diklaim sebagai fakta final sebelum konfirmasi sekolah. |
| Program/jurusan SMK (`BDP` & `OTKP` dari `MajorSeeder.php`) | **Referensi Lama** (`Membutuhkan Konfirmasi`) | Tabel `majors` disiapkan di rancangan DB; daftar jurusan aktif menunggu konfirmasi sekolah. |
| Daftar guru, foto guru, foto gedung/fasilitas (`sekolah-2`, `sekolah-3`), berita/kegiatan/agenda nyata | **Belum Tersedia** | Saat implementasi awal, hanya gunakan placeholder bertanda jelas (`[Contoh Pengembangan]`) dan aset repo lama yang disetujui (`logo-sekolah.png`, `sambutan.png`, `sekolah-1.png` setelah konfirmasi izin). |
| Alur PPDB detail (kuota per gelombang, jadwal buka-tutup, syarat dokumen pasti) | **Asumsi Sementara** (`Membutuhkan Konfirmasi`) | Blueprint menyediakan alur bertahap + verifikasi admin + riwayat status yang dapat dikonfigurasi tanpa hardcode aturan seleksi otomatis atau pembayaran online. |
| Apakah pembaruan profil oleh `Guru` langsung tayang publik atau menunggu moderasi `Admin` | **Asumsi Sementara** (`Membutuhkan Konfirmasi`) | Pada SRS `UC08` & Figcraft halaman `17`, edit profil guru langsung tersinkronisasi; blueprint memberi catatan opsi moderasi bila sekolah menginginkannya. |
| Brief tugas dosen (ketentuan khusus penilaian/format laporan) | **Belum Tersedia** | Blueprint disusun mengikuti standar SRS IEEE 830, Project Plan FWD, dan Master Prompt. |
