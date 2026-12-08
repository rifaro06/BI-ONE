# Paket Kontribusi 05 — Muhamad Irfan Pratama

- **Peran:** Developer Autentikasi, Hak Akses, Modul PPDB, & Portal Guru
- **Usulan Branch:** `feature/irfan-auth-ppdb`

## Deskripsi Tugas
Bertanggung jawab atas alur autentikasi (registrasi calon siswa, login/logout terpadu), pembatasan hak akses berbasis peran (`student`, `teacher`, `admin`), formulir pendaftaran PPDB SMP/SMK, unggah berkas privat, verifikasi dokumen oleh admin, dashboard siswa & guru, serta pengujian keamanannya.

## Modul Tanggung Jawab
- Autentikasi Sanctum & `RoleMiddleware`.
- Portal Calon Siswa (`student`), Portal Guru (`teacher`), dan Verifikasi PPDB di Panel Admin.
- Pengujian validasi, otorisasi, upload privat, dan anti-IDOR.

## File yang Menjadi Tanggung Jawab
- `backend/app/Http/Middleware/RoleMiddleware.php`
- `backend/app/Http/Controllers/Api/AuthController.php`
- `backend/app/Http/Controllers/Api/PpdbStudentController.php`
- `backend/app/Http/Controllers/Api/TeacherProfileController.php`
- `backend/app/Http/Controllers/Api/Admin/AdminPpdbController.php`
- `backend/tests/Feature/AuthAndRoleTest.php`
- `backend/tests/Feature/PpdbAndSecurityTest.php`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/pages/auth/LoginPage.jsx`, `frontend/src/pages/auth/RegisterPage.jsx`
- `frontend/src/pages/student/*.jsx`
- `frontend/src/pages/teacher/TeacherDashboardPage.jsx`
- `frontend/src/pages/admin/AdminPpdbListPage.jsx`, `frontend/src/pages/admin/AdminPpdbDetailPage.jsx`

## Instruksi Pengerjaan / Pemeriksaan
1. Uji alur registrasi calon siswa baru, simpan draf, pilihan jenjang **SMP** vs **SMK** (wajib pilih jurusan jika SMK), unggah 4 dokumen wajib, dan kirim final.
2. Verifikasi bahwa dokumen PPDB tersimpan di `backend/storage/app/private/ppdb/` dan tidak dapat diakses langsung lewat URL publik maupun akun siswa lain.
3. Uji halaman Admin untuk verifikasi tiap dokumen (`Valid` / `Minta Revisi`), pembaruan status seleksi, dan pencatatan riwayat status.
4. Uji login akun Guru dan pembaruan profil pribadi guru.

## Checklist Pengujian
- [ ] `php artisan test --filter=AuthAndRoleTest` dan `PpdbAndSecurityTest` seluruhnya lulus.
- [ ] Siswa A mendapat `403` saat mengakses dokumen Siswa B.
- [ ] Akun `student` dan `teacher` ditolak mengakses route `/api/v1/admin/*`.
- [ ] Cetak ringkasan pendaftaran siswa (`/siswa/pengumuman`) tampil rapi saat print.

## Kriteria Penyelesaian
Seluruh alur autentikasi, PPDB, verifikasi dokumen privat, dan portal guru berfungsi aman tanpa celah IDOR atau kebocoran hak akses.

## Panduan Commit & Push GitHub
```bash
git switch main
git pull origin main
git switch -c feature/irfan-auth-ppdb
git add backend/app/Http/Middleware backend/app/Http/Controllers/Api/AuthController.php backend/app/Http/Controllers/Api/PpdbStudentController.php backend/app/Http/Controllers/Api/TeacherProfileController.php backend/app/Http/Controllers/Api/Admin/AdminPpdbController.php backend/tests/Feature/AuthAndRoleTest.php backend/tests/Feature/PpdbAndSecurityTest.php frontend/src/context frontend/src/pages/auth frontend/src/pages/student frontend/src/pages/teacher frontend/src/pages/admin/AdminPpdbListPage.jsx frontend/src/pages/admin/AdminPpdbDetailPage.jsx
git commit -m "fitur: memverifikasi autentikasi, hak akses, dan alur lengkap PPDB privat"
git push -u origin feature/irfan-auth-ppdb
```
