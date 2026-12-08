# Laporan Pengujian dan QA — BI ONE

- **Tanggal Uji:** 8 Desember 2026
- **Lingkungan Uji:** Windows, PHP `8.2.12`, Laravel `11.57.2`, Node.js `v22.12.0`, Vite `8.4.2`, SQLite `:memory:` (Feature Tests) & SQLite lokal (Uji Live End-to-End).

---

## 1. Ringkasan Hasil Pengujian Otomatis

### A. Backend (`php artisan test`)
- **Hasil:** **9 passed, 0 failed (46 assertions)** — durasi `1.60s`.
- **Cakupan uji terverifikasi:**
  - `AuthAndRoleTest`:
    - Registrasi calon siswa baru selalu mendapat peran `student` meskipun payload mencoba menyisipkan peran `admin`.
    - Middleware peran menolak akses silang (`403 Forbidden`) antar role (`student` ke `/admin/*` & `/teacher/*`, `teacher` ke `/ppdb/*` & `/admin/*`), dan mengizinkan `admin` (`200 OK`).
    - Alur login & logout token Sanctum berjalan normal.
  - `PpdbAndSecurityTest`:
    - Pendaftaran jenjang `SMK` menolak submit final (`422`) apabila jurusan SMK atau 4 dokumen wajib belum lengkap.
    - Dokumen PPDB disimpan ke disk `local` (`storage/app/private/ppdb/...`) dan dipastikan tidak tersimpan di disk `public`.
    - Anti-IDOR: Calon siswa lain menerima `403 Forbidden` saat mencoba mengakses dokumen milik siswa lain.
    - Pemilik dokumen dan Admin berhasil mengunduh/pratinjau dokumen (`200 OK`).
    - Admin berhasil memverifikasi dokumen dan mengubah status menjadi `Diterima`, serta tercatat pada `registration_status_histories`.
  - `PublicAndAdminContentTest`:
    - Endpoint `/api/v1/public/profiles` hanya menampilkan jenjang `SMP` dan `SMK`.
    - Endpoint `/api/v1/public/news` menyembunyikan artikel berstatus `draft`.
    - Guru berhasil memperbarui profil pribadinya (`PUT /api/v1/teacher/profile`).
    - Admin berhasil membuat berita beserta unggahan gambar tanpa ketergantungan ekstensi PHP GD.

### B. Frontend (`npm run lint` & `npm run build`)
- `npm run lint` (`oxlint`): **0 errors** (18 warning non-blocking terkait Fast Refresh/effect).
- `npm run build` (`vite build`): **Lulus** (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js` terbentuk bersih dalam `1.12s`).

### C. Pengujian Integrasi Live (Frontend Proxy ↔ Backend API ↔ Database)
- Server backend (`php artisan serve --port=8000`) dan server frontend (`vite --port 5173`) dijalankan bersamaan:
  - `GET http://127.0.0.1:5173/` → HTTP `200`
  - `GET http://127.0.0.1:5173/api/v1/health` → `BI ONE API aktif.`
  - `GET http://127.0.0.1:5173/api/v1/public/home` → mengembalikan `2` profil (`SMP` & `SMK`) dan `2` jurusan SMK
  - `POST http://127.0.0.1:5173/api/v1/auth/login` + `GET /api/v1/admin/dashboard` → login role `admin` dan pengambilan statistik dashboard berhasil (`200 OK`).

---

## 2. Catatan Keterbatasan & Hal yang Masih Memerlukan Verifikasi Lanjut
1. Data sekolah pada seeder awal masih berstatus `needs_confirmation` sampai tim menerima data resmi final dari pihak SMP dan SMK Bina Ikhwani Bogor.
2. Pengujian visual manual penuh di browser (Chrome/mobile viewport `390px`) dan pengujian koneksi ke MySQL XAMPP (`bi_one`) disarankan dilakukan saat sesi demo lokal dengan layanan MySQL XAMPP aktif.
