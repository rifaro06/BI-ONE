# BI ONE — Bina Ikhwani One

*One School. One Platform. One Future.*

Platform portal informasi sekolah terpadu dan layanan Penerimaan Peserta Didik Baru (PPDB) daring untuk **SMP Bina Ikhwani Bogor** dan **SMK Bina Ikhwani Bogor** (SMKS Bina Ikhwani Dramaga).

---

## Cakupan Lembaga

- **SMP Bina Ikhwani Bogor**
- **SMK Bina Ikhwani Bogor (SMKS Bina Ikhwani Dramaga)**

---

## Fitur Utama

1. **Website Publik (Tanpa Login):**
   - Beranda terpadu SMP dan SMK Bina Ikhwani Bogor.
   - Profil Sekolah terpisah untuk jenjang SMP dan SMK (sejarah, visi, misi, identitas, dan sambutan pimpinan).
   - Program Pendidikan SMP serta Kompetensi Keahlian SMK.
   - Halaman Dewan Guru & Staf (dokumentasi foto bersama serta direktori dengan filter unit dan pencarian).
   - Fasilitas Sekolah, Kegiatan Sekolah, Berita & Artikel, Agenda, serta Galeri Foto & Tata Tertib Siswa.
   - Informasi PPDB (alur, daftar berkas, serta poster & informasi ekstrakurikuler) dan Halaman Kontak Resmi terintegrasi peta Google Maps.
2. **Portal Calon Siswa (PPDB Daring):**
   - Registrasi akun mandiri dan login terautentikasi.
   - Formulir pendaftaran bertahap untuk jenjang **SMP** atau **SMK** (disertai pilihan kompetensi keahlian untuk SMK) dengan fitur simpan draf.
   - Unggah berkas persyaratan (`PDF`, `JPG`, `JPEG`, `PNG` maks. 2 MB) ke penyimpanan privat serta unggah ulang apabila memerlukan perbaikan.
   - Pemantauan status pendaftaran, status verifikasi tiap berkas, riwayat perubahan status, cetak ringkasan pendaftaran, serta pengingat konfirmasi via WhatsApp ke panitia unit SMP atau SMK.
3. **Panel Administrator:**
   - Ringkasan statistik PPDB dan aktivitas pendaftar.
   - Pemeriksaan biodata pendaftar, pratinjau dokumen privat terotorisasi, verifikasi per dokumen, serta pembaruan status seleksi tercatat.
   - Pengelolaan profil SMP & SMK, nomor WhatsApp layanan PPDB, kompetensi keahlian SMK, data guru (beserta opsi akun login), fasilitas, berita, pengumuman, kegiatan, agenda, dan galeri.
4. **Portal Dewan Guru:**
   - Dashboard ringkasan guru dan pembaruan profil pribadi.
   - Pengelolaan konten berita, agenda, galeri, serta informasi profil dan jurusan sekolah sesuai otorisasi.

---

## Teknologi yang Digunakan

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Axios, Lucide React.
- **Backend:** Laravel 11 REST API (PHP 8.2+), Laravel Sanctum.
- **Database:** MySQL / MariaDB (XAMPP) atau SQLite untuk pengujian cepat lokal.

---

## Struktur Direktori

```text
BI-ONE/
├── backend/         # Laravel 11 REST API, migrasi, model, seeder, storage, & pengujian
├── frontend/        # React 19 + Vite + Tailwind CSS SPA
└── design-assets/   # Aset gambar dasar proyek
```

---

## Prasyarat & Cara Menjalankan Secara Lokal

### Prasyarat
- PHP `>= 8.2` (ekstensi `pdo_mysql`, `pdo_sqlite`, `fileinfo`, `mbstring`, `openssl`, `zip`)
- Composer `>= 2.x`
- Node.js `>= 20.x` dan npm
- MySQL / MariaDB (misalnya XAMPP) atau SQLite

### 1. Menyiapkan dan Menjalankan Backend (`backend/`)

```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

*(Pada Git Bash/macOS/Linux gunakan `cp .env.example .env`.)*

Pilih salah satu mode database pada `backend/.env`:
- **Mode SQLite (bawaan `.env.example`):** pastikan `DB_CONNECTION=sqlite` aktif dan buat berkas `database/database.sqlite` apabila belum ada:
  ```powershell
  New-Item -ItemType File -Path database/database.sqlite -Force
  ```
- **Mode MySQL / MariaDB (XAMPP):** aktifkan MySQL di XAMPP, buat database `bi_one` (`utf8mb4_unicode_ci`), lalu sesuaikan konfigurasi `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=bi_one`, `DB_USERNAME=root`, dan `DB_PASSWORD=` pada `backend/.env`.

Setelah konfigurasi database siap, jalankan migrasi, pengisian data awal, tautan penyimpanan publik, dan server backend:

```powershell
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000
```

### 2. Menyiapkan dan Menjalankan Frontend (`frontend/`)

Pada terminal baru:

```powershell
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173` melalui browser. Permintaan `/api/*` dan `/storage/*` secara otomatis diteruskan ke backend (`http://127.0.0.1:8000`) melalui konfigurasi proxy di `frontend/vite.config.js`.

---

## Cara Menjalankan Pengujian

Jalankan pengujian backend dan pemeriksaan frontend berikut dari direktori masing-masing:

```powershell
# 1. Pengujian otomatis backend (Unit & Feature Tests)
cd backend
php artisan test

# 2. Pemeriksaan lint & build produksi frontend
cd frontend
npm run lint
npm run build
```

---

## Dokumentasi Lengkap Proyek

Seluruh dokumen resmi proyek (Perencanaan Proyek, Analisis dan Perancangan Sistem, Desain UI/UX, Panduan Instalasi dan Penggunaan, Laporan Pengujian & QA, Laporan Progress, serta Materi Presentasi) dikelola secara terpusat di Google Drive Kelompok 6:

- [Google Drive Dokumentasi BI ONE (Kelompok 6)](https://drive.google.com/drive/folders/1iLe_AnDoDL4chyrgMh-aDNzK02Eerbzb)
