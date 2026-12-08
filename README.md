# BI ONE — Bina Ikhwani One

*One School. One Platform. One Future.*

Platform website informasi sekolah terpadu dan sistem Penerimaan Peserta Didik Baru (PPDB) daring untuk **SMP dan SMK Bina Ikhwani Bogor**.

---

## Ruang Lingkup Fitur

1. **Website Publik (Tanpa Login):**
   - Beranda terpadu SMP dan SMK Bina Ikhwani Bogor.
   - Profil sekolah terpisah untuk jenjang **SMP** dan **SMK**.
   - Program pendidikan SMP serta program & kompetensi keahlian SMK.
   - Direktori Dewan Guru & Staf (dengan filter unit dan pencarian).
   - Fasilitas kampus, Kegiatan sekolah, Berita & Pengumuman, Agenda/Event, Galeri foto, Kontak resmi, dan Informasi PPDB.
2. **Portal Calon Siswa (PPDB Daring):**
   - Registrasi akun mandiri dan login terautentikasi.
   - Formulir pendaftaran dengan pilihan jenjang **SMP** atau **SMK** (disertai pilihan kompetensi keahlian untuk SMK) dan fitur simpan draf.
   - Unggah dokumen persyaratan (PDF/JPG/PNG maks. 2 MB) ke penyimpanan privat dan unggah ulang bila berstatus *Perlu Perbaikan*.
   - Pemantauan status pendaftaran, status tiap dokumen, riwayat perubahan status, dan cetak bukti ringkasan pendaftaran.
3. **Panel Administrator:**
   - Dashboard ringkasan statistik PPDB dan aktivitas terbaru.
   - Pemeriksaan data pendaftar, pratinjau dokumen privat terotorisasi, verifikasi per dokumen, dan pembaruan status seleksi tercatat.
   - Pengelolaan profil SMP & SMK, program keahlian SMK, fasilitas, data guru (beserta opsi pembuatan akun guru), berita, pengumuman, kegiatan, agenda, dan galeri.
4. **Portal Dewan Guru:**
   - Login khusus guru dan pengelolaan data profil serta foto profil milik sendiri.

---

## Teknologi yang Digunakan

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Axios, Lucide Icons.
- **Backend:** Laravel 11 REST API (PHP 8.2+), Laravel Sanctum.
- **Database:** MySQL / MariaDB (XAMPP) atau SQLite untuk pengujian cepat lokal.

---

## Struktur Direktori

```text
BI-ONE/
├── backend/            # Laravel 11 REST API, migrasi, model, seeder, & feature test
├── frontend/           # React + Vite + Tailwind CSS SPA
├── docs/               # Dokumentasi SRS, arsitektur, ERD, API, desain, & panduan
├── design-assets/      # Aset visual referensi proyek
├── tests/              # Laporan pengujian & skenario QA
├── contrib-packages/   # Paket pembagian kerja terstruktur untuk 5 anggota tim
├── CONTRIBUTING.md
├── PANDUAN_PENGEMBANGAN.md
└── FINAL-ACCEPTANCE-TEST.md
```

---

## Instalasi dan Menjalankan Proyek Secara Lokal

### Prasyarat
- PHP `>= 8.2` (ekstensi `pdo_mysql`, `pdo_sqlite`, `fileinfo`, `mbstring`, `openssl`, `zip`)
- Composer `>= 2.x`
- Node.js `>= 20.x` dan npm
- MySQL / MariaDB (mis. XAMPP) atau SQLite

### 1. Setup Backend (`backend/`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

*(Pada Windows PowerShell, gunakan `Copy-Item .env.example .env`.)*

### 2. Konfigurasi Database

Pilih salah satu mode database pada `backend/.env`:

- **Opsi A — SQLite (Cepat untuk pengembangan lokal, default `.env.example`):**
  Pastikan `DB_CONNECTION=sqlite` aktif, lalu buat file kosong `backend/database/database.sqlite` bila belum ada:
  ```bash
  # Bash / Git Bash
  touch database/database.sqlite
  ```
  ```powershell
  # Windows PowerShell (di dalam folder backend)
  New-Item -ItemType File -Path database/database.sqlite -Force
  ```
- **Opsi B — MySQL / MariaDB (XAMPP):**
  Buat database `bi_one` (collation `utf8mb4_unicode_ci`) di phpMyAdmin/MySQL, lalu aktifkan baris MySQL pada `backend/.env`:
  ```env
  DB_CONNECTION=mysql
  DB_HOST=127.0.0.1
  DB_PORT=3306
  DB_DATABASE=bi_one
  DB_USERNAME=root
  DB_PASSWORD=
  ```

Setelah database siap, jalankan migrasi, seeder data awal, tautan storage, dan server backend:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000
```

> Catatan: `php artisan migrate --seed` otomatis mengisi data sekolah, konten awal, akun uji, dan 4 dokumen PPDB sintetis di `backend/storage/app/private/ppdb/1/`. Pastikan `backend/storage/app/public/seed/` tetap tersedia dan `storage:link` telah dijalankan agar gambar berita dan galeri tampil normal.

### 3. Setup & Menjalankan Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

*(Salin `.env.example` ke `.env` opsional jika perlu mengubah `VITE_API_BASE_URL`; secara bawaan Vite mengarah ke `/api/v1`.)*

Buka browser di `http://localhost:5173`. Request `/api/*` dan `/storage/*` otomatis diarahkan ke backend (`http://127.0.0.1:8000`) melalui `frontend/vite.config.js`.

---

## Akun Uji Pengembangan Lokal & Batas Penggunaannya

Seeder awal (`InitialDataSeeder`) menyediakan akun uji lokal berikut dengan kata sandi bawaan **`BioneDev!2026`** (dapat diubah melalui variabel `SEED_DEMO_PASSWORD` di `backend/.env` sebelum menjalankan `db:seed`):

| Peran | Email | Keterangan |
|---|---|---|
| Administrator | `admin@binaikhwani.sch.id` | Panel Admin & Verifikasi PPDB |
| Guru | `guru@binaikhwani.sch.id` | Portal Profil Guru Mandiri (status publik `inactive` secara default) |
| Calon Siswa (Baru) | `siswa@binaikhwani.sch.id` | Akun siswa siap uji pengisian formulir dari awal |
| Calon Siswa (PPDB) | `demo.ppdb@binaikhwani.sch.id` | Memiliki pendaftaran sintetis `PPDB-2026-0001` & 4 berkas uji |

### Batas Penggunaan Akun Uji
1. Seluruh akun di atas **hanya untuk pengembangan dan pengujian lokal**, bukan akun produksi.
2. **Wajib mengganti kata sandi** (atau menonaktifkan/menghapus akun uji) sebelum deployment ke server publik/produksi.
3. Data pendaftaran `PPDB-2026-0001` dan keempat berkas di dalamnya (`kartu-keluarga.pdf`, `akta-kelahiran.pdf`, `rapor-terakhir.pdf`, `pas-foto.png`) bersifat **sintetis** untuk simulasi verifikasi dan tidak memuat data pribadi siswa asli.
4. Akun `guru@binaikhwani.sch.id` berstatus `inactive` di tabel `teachers` secara bawaan agar direktori publik `/guru` tidak menampilkan profil guru sebelum data resmi diaktifkan oleh Administrator.

---

## Pembagian Pekerjaan Anggota Tim

Koordinasi pengerjaan dan kepemilikan file antaranggota diatur agar tidak terjadi tumpang tindih. Detail tugas dan daftar file masing-masing anggota tersedia di [Indeks Paket Kontribusi](contrib-packages/README.md):

| No | Anggota | Peran & Fokus Area | Branch Resmi | Dokumen Paket |
|---|---|---|---|---|
| 1 | **Riez Rafa Roro** | Project Manager, Arsitektur, Integrasi, Komponen Bersama, & Final QC | `feature/riez-project-integration` | [01-RIEZ-ARSI-INTEGRASI.md](contrib-packages/01-RIEZ-ARSI-INTEGRASI.md) |
| 2 | **Syahid Thoriq Abdul Aziz** | Frontend Website Publik & Evaluasi Antarmuka | `feature/syahid-frontend` | [02-SYAHID-FRONTEND-PUBLIK.md](contrib-packages/02-SYAHID-FRONTEND-PUBLIK.md) |
| 3 | **Noval Maulani** | Backend, Database, API Konten, & Pengujian API | `feature/noval-backend` | [03-NOVAL-BACKEND-DATABASE.md](contrib-packages/03-NOVAL-BACKEND-DATABASE.md) |
| 4 | **Muhamad Ikrom** | Dokumentasi, SRS, Validasi Data Sekolah, & QA | `feature/ikrom-documentation-qa` | [04-IKROM-ANALISIS-DOKUMENTASI-QA.md](contrib-packages/04-IKROM-ANALISIS-DOKUMENTASI-QA.md) |
| 5 | **Muhamad Irfan Pratama** | Autentikasi, Hak Akses, Alur PPDB, & Portal Guru | `feature/irfan-auth-ppdb` | [05-IRFAN-AUTENTIKASI-PPDB.md](contrib-packages/05-IRFAN-AUTENTIKASI-PPDB.md) |

---

## Panduan Git & Aturan Kontribusi

Seluruh anggota wajib mengikuti [CONTRIBUTING.md](CONTRIBUTING.md) dan [PANDUAN_PENGEMBANGAN.md](PANDUAN_PENGEMBANGAN.md):
- Selalu sinkronkan branch `main` (`git pull origin main`) sebelum memulai tugas.
- **Jangan bekerja atau push langsung ke `main`**. Gunakan branch masing-masing (seperti `feature/riez-project-integration`, `feature/syahid-frontend`, `feature/noval-backend`, `feature/ikrom-documentation-qa`, `feature/irfan-auth-ppdb`) dan ajukan Pull Request untuk direview.
- Gunakan pesan commit Bahasa Indonesia yang spesifik (mis. `fitur: ...`, `perbaikan: ...`, `dokumen: ...`).
- **Jangan pernah commit** `.env`, file `*.sqlite`, `node_modules/`, `vendor/`, file build (`frontend/dist/`), token/password pribadi, maupun data pribadi siswa.

---

## Panduan Pengujian Sebelum Commit

Jalankan seluruh pemeriksaan berikut sebelum melakukan commit dan mengajukan Pull Request:

```bash
# 1. Pengujian backend (Laravel Feature & Unit Tests)
cd backend
php artisan test

# 2. Pemeriksaan lint & build produksi frontend
cd frontend
npm run lint
npm run build
```

Pastikan juga `git status` bersih dari file sementara, log, atau `.env` sebelum melakukan `git add` dan `git commit`.

---

## Dokumentasi Lanjutan

- [Panduan Kontribusi Tim](CONTRIBUTING.md)
- [Panduan Standar Pengembangan](PANDUAN_PENGEMBANGAN.md)
- [Indeks Paket Kontribusi 5 Anggota](contrib-packages/README.md)
- [Inventaris & Status Verifikasi Data](docs/00-INVENTARIS-DAN-STATUS-DATA.md)
- [SRS & Kebutuhan Sistem](docs/01-SRS-DAN-KEBUTUHAN-SISTEM.md)
- [Rancangan Database & ERD](docs/04-RANCANGAN-DATABASE-DAN-ERD.md)
- [Kontrak REST API](docs/05-RANCANGAN-API.md)
- [Panduan Instalasi, Demo, & Deployment](docs/09-PANDUAN-INSTALASI-DEMO-DEPLOYMENT.md)
- [Laporan Pengujian & QA](tests/LAPORAN_PENGUJIAN_DAN_QA.md)
- [Laporan Final Acceptance Test](FINAL-ACCEPTANCE-TEST.md)
