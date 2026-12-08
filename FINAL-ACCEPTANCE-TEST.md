# Laporan Final Acceptance Test — BI ONE

- **Tanggal Pengujian:** 8 Desember 2026
- **Workspace:** `c:\Riez Rafa Roro\Final Project BI ONE`
- **Lingkungan Uji:** Windows, PHP `8.2.12`, Laravel `11.57.2`, Node.js `v22.12.0`, Vite `8.4.2`, SQLite (`backend/database/database.sqlite`).
- **Status Kesiapan Demo:** **Siap Demo Lokal** *(dengan catatan pemeriksaan visual interaktif di browser Chrome perlu dilakukan manual oleh Project Manager karena koneksi otomasi browser mengalami timeout saat inisialisasi).*

---

## 1. Ringkasan Eksekusi & Hasil Pengujian

| Area Pengujian | Metode | Hasil Aktual | Catatan |
|---|---|---|---|
| **Migrasi DB dari Kosong** | `php artisan migrate:fresh --seed` setelah menghapus `database.sqlite` | **LULUS** (8 berkas migrasi, 13 tabel inti + Sanctum, `769 ms`) | Berjalan dari kondisi database benar-benar kosong. |
| **Backend Automated Tests** | `php artisan test` (`AuthAndRoleTest`, `PpdbAndSecurityTest`, `PublicAndAdminContentTest`) | **LULUS** (`9 passed, 0 failed, 46 assertions`) | Dijalankan ulang setelah perbaikan bug terakhir. |
| **Frontend Static & Build** | `npm run lint` (`oxlint`) & `npm run build` (`vite`) | **LULUS** (`0 errors`, 18 warning non-blocking; `dist` terbangun dalam `1.81s`) | Tidak ada referensi `SMA`, URL placeholder eksternal, atau handler kosong di JSX. |
| **Live Server & Proxy Integration** | Request live ke Vite `127.0.0.1:5173` yang mem-proxy ke Laravel `127.0.0.1:8000` | **LULUS (`58/58` skenario lulus, `0` gagal)** | Rincian tiap skenario tercantum pada Bagian 2. |
| **Inspeksi Visual Browser Chrome** | Koneksi remote debugging browser | **BELUM TERLAKSANA (Terhambat)** | Sesi browser gagal tersambung (`context deadline exceeded`); lihat Bagian 5. |

---

## 2. Rincian Skenario yang Benar-Benar Berhasil Diuji (Live Server)

Seluruh skenario berikut dijalankan secara nyata terhadap server backend (`127.0.0.1:8000`) dan frontend (`127.0.0.1:5173`) yang aktif:

1. **Rute SPA Frontend & Aset Lokal (`17/17` LULUS):**
   - Seluruh 13 rute publik & autentikasi (`/`, `/profil`, `/program`, `/guru`, `/fasilitas`, `/kegiatan`, `/berita`, `/agenda`, `/galeri`, `/kontak`, `/ppdb`, `/masuk`, `/daftar`) merespons `HTTP 200` dengan HTML SPA (`<div id="root"></div>`) saat diakses dengan header `Accept: text/html`.
   - Keempat berkas gambar (`/images/logo-sekolah.png`, `/images/sambutan.png`, `/images/sekolah-1.png`, `/storage/seed/sekolah-1.png`) merespons `HTTP 200`.
2. **Endpoint Konten Publik & Cakupan SMP/SMK (`11/11` LULUS):**
   - Seluruh endpoint (`/public/home`, `/profiles`, `/majors`, `/teachers`, `/facilities`, `/activities`, `/galleries`, `/events`, `/news`, `/announcements`) merespons `HTTP 200` dengan `success: true`.
   - `/public/profiles` terverifikasi hanya mengembalikan jenjang `SMP` dan `SMK` (bebas `SMA`).
3. **Registrasi Calon Siswa, Pembatasan Role, & Alur PPDB (`15/15` LULUS):**
   - `POST /api/v1/auth/register` (termasuk percobaan injeksi `role: "admin"`) tetap mengunci role menjadi `student` (`HTTP 201`).
   - Akun `student` ditolak (`HTTP 403`) saat mengakses `/admin/dashboard` dan `/teacher/profile`.
   - Simpan draf PPDB jenjang `SMK` + jurusan `BDP` berhasil (`HTTP 200`).
   - Unggah 4 dokumen wajib (`kk`, `akta_kelahiran`, `rapor` PDF; `pas_foto` PNG) berhasil (`HTTP 200`).
   - **Perlindungan Dokumen Privat & Anti-IDOR:** URL publik `/storage/<file_path>` mengembalikan `HTTP 404` (tidak terekspos ke publik); siswa pemilik berhasil mengunduh berkas (`HTTP 200`, `application/pdf`); akun siswa lain (`siswa@binaikhwani.sch.id`) ditolak (`HTTP 403`).
   - Submit final PPDB menerbitkan nomor pendaftaran `PPDB-2026-...` dan status `Menunggu Verifikasi` (`HTTP 200`), endpoint `/ppdb/summary` mengembalikan ringkasan lengkap, dan `POST /auth/logout` langsung mencabut token (`GET /auth/me` menjadi `401`).
4. **Panel Administrator & Pengelolaan Konten (`12/12` LULUS):**
   - Login admin (`admin@binaikhwani.sch.id`) berhasil dan `/admin/dashboard` mengembalikan statistik pendaftar terpadu.
   - Admin berhasil pratinjau berkas privat pendaftar (`HTTP 200`), memverifikasi berkas (`verified`), dan memperbarui status seleksi menjadi `Diterima` dengan pencatatan otomatis ke `registration_status_histories`.
   - CRUD Pengumuman, Agenda/Event, Kegiatan, Berita + unggah thumbnail + akses `/public/news/{slug}`, Galeri + unggah foto, Jurusan SMK (`majors`), Fasilitas, serta Tambah Guru sekaligus pembuatan akun login guru terverifikasi berjalan (`201`/`200`).
5. **Portal Guru & Pembatasan Akses (`3/3` LULUS):**
   - Login guru (`guru@binaikhwani.sch.id`) berhasil (`HTTP 200`).
   - Guru ditolak (`HTTP 403`) saat mengakses `/admin/dashboard` dan `/ppdb/my-registration`.
   - Pembaruan profil pribadi guru berhasil disimpan (`HTTP 200`).

---

## 3. Bukti Screenshot

- **Screenshot browser tidak tersedia** pada laporan ini karena sesi otomasi browser Chrome tidak dapat tersambung (timeout inisialisasi koneksi remote debugging). Pengujian visual pada viewport desktop dan mobile `390px` tetap perlu diverifikasi langsung di browser oleh Project Manager menggunakan langkah pada Bagian 7.

---

## 4. Bug yang Ditemukan dan Perbaikannya

1. **Bug Validasi `create_account` pada Tambah Guru (`AdminTeacherController.php`):**
   - **Temuan:** Aturan validasi `required_if:create_account,true` tidak terpicu saat frontend mengirim `'1'` melalui `FormData`.
   - **Perbaikan:** Diubah menjadi `required_if:create_account,1,true` pada [AdminTeacherController.php](backend/app/Http/Controllers/Api/Admin/AdminTeacherController.php) dan diuji ulang melalui skenario live tambah guru + login akun baru (`HTTP 201` & `200`).
2. **Konfigurasi Environment Lokal Belum Disesuaikan (`backend/.env`):**
   - **Temuan:** `APP_NAME` masih `"Laravel"`, `APP_TIMEZONE` masih `UTC`, `APP_LOCALE` masih `en`, dan `APP_URL` masih `http://localhost`.
   - **Perbaikan:** Diselaraskan menjadi `APP_NAME="BI ONE"`, `APP_TIMEZONE=Asia/Jakarta`, `APP_LOCALE=id`, dan `APP_URL=http://localhost:8000` di `backend/.env` dan [backend/.env.example](backend/.env.example).
3. **Ketiadaan Fitur Edit Berita pada Panel Admin (`AdminContentPage.jsx`):**
   - **Temuan:** Tab Berita di [AdminContentPage.jsx](frontend/src/pages/admin/AdminContentPage.jsx) sebelumnya hanya mendukung Tambah dan Hapus meskipun endpoint `PUT /admin/news/{id}` sudah tersedia di backend.
   - **Perbaikan:** Ditambahkan tombol **Edit** pada daftar berita dan mode edit di formulir berita agar admin dapat mengubah isi atau status (`Draf` ↔ `Terbit`).

---

## 5. Masalah yang Masih Tersisa (Catatan Jujur)

1. **Pengujian Visual & Console Browser Langsung Belum Dieksekusi Otomatis:** Karena koneksi remote debugging Chrome gagal timeout, pengecekan *render layout*, *overflow* layar `390px`, dan *browser console* secara visual masih perlu diperiksa langsung di browser.
2. **Status Data Sekolah Masih Referensi:** Data profil SMP & SMK (`NPSN`, nama kepala sekolah, jurusan SMK `BDP`/`OTKP`, serta daftar guru contoh) masih bertanda `needs_confirmation` menunggu konfirmasi resmi dari pihak SMP & SMK Bina Ikhwani Bogor.
3. **Database Aktif Lokal Memakai SQLite:** Layanan MySQL XAMPP (`port 3306`) sedang tidak aktif pada mesin uji sehingga seluruh pengujian dijalankan pada SQLite; pengujian pada MySQL XAMPP (`bi_one`) perlu dilakukan saat layanan MySQL diaktifkan.
4. **Ekstensi PHP `gd` & Warning `openssl` di CLI Lokal:** Ekstensi `gd` tidak terpasang pada PHP CLI lokal (upload gambar tetap berfungsi lewat `fileinfo`). Selain itu, PHP CLI lokal mengeluarkan warning `PHP Warning: Module "openssl" is already loaded in Unknown on line 0` ke `stderr`; di Windows PowerShell 5.1, penggunaan `2>&1` pada perintah `php artisan` membuat PowerShell melaporkan exit code `1` meskipun proses `php.exe` asli berakhir dengan `ExitCode = 0` (sudah diverifikasi langsung via `Start-Process` untuk `migrate:status`, `migrate:fresh --seed`, dan `artisan test`).
5. **Pembersihan Storage Pengujian:** Sisa file unggahan UAT sebelumnya di `storage/app/private/ppdb/` dan `storage/app/public/news/` telah dibersihkan, dan `PublicAndAdminContentTest` telah dilengkapi `Storage::fake('public')` agar test suite tidak lagi meninggalkan file ke disk nyata.

---

## 6. Akun Demo Pengembangan (KHUSUS LOKAL — JANGAN DIPAKAI PRODUKSI)

Akun berikut dibuat oleh [InitialDataSeeder.php](backend/database/seeders/InitialDataSeeder.php) (kata sandi default pengembangan: `BioneDev!2026`, dapat diganti lewat variabel `SEED_DEMO_PASSWORD` di `backend/.env` sebelum `php artisan db:seed`):

| Peran | Email | Kata Sandi Demo Lokal | Tujuan Uji |
|---|---|---|---|
| **Administrator** | `admin@binaikhwani.sch.id` | `BioneDev!2026` | Dashboard overview, verifikasi `PPDB-2026-0001`, pratinjau berkas privat, kelola konten & guru |
| **Dewan Guru** | `guru@binaikhwani.sch.id` | `BioneDev!2026` | Dashboard guru & edit profil pribadi guru |
| **Calon Siswa (Baru)** | `siswa@binaikhwani.sch.id` | `BioneDev!2026` | Akun kosong siap uji isi formulir PPDB & unggah berkas dari awal |
| **Calon Siswa (Demo PPDB)** | `demo.ppdb@binaikhwani.sch.id` | `BioneDev!2026` | Sudah memiliki pendaftaran contoh `PPDB-2026-0001` (`Menunggu Verifikasi`) & 4 dokumen uji di penyimpanan privat |

> **Peringatan Keamanan:** Jangan pernah menggunakan kata sandi demo di atas untuk lingkungan produksi. Wajib ubah kata sandi atau nonaktifkan akun demo sebelum publikasi online.

---

## 7. Instruksi Menjalankan Aplikasi untuk Pemeriksaan Manual

Saat laporan ini selesai, server backend (`http://127.0.0.1:8000`) dan frontend (`http://127.0.0.1:5173`) sudah dalam kondisi aktif dengan database bersih hasil `migrate:fresh --seed`.

Jika ingin menjalankan ulang dari terminal:

```bash
# Terminal 1 — Backend Laravel
cd backend
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8000

# Terminal 2 — Frontend React + Vite
cd frontend
npm run dev
```

Buka `http://127.0.0.1:5173` (atau `http://localhost:5173`) di browser untuk melakukan pemeriksaan manual pada tampilan desktop dan mobile (`390px`), lalu periksa DevTools (`Console` dan `Network`).
