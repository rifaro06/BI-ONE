# Paket Kontribusi 03 — Noval Maulani

- **Peran:** Backend Developer, Database Engineer, & Pengujian API Konten
- **Usulan Branch:** `feature/noval-backend`

## Deskripsi Tugas
Bertanggung jawab atas skema database relasional (13 tabel), migrasi, model Eloquent, seeder referensi aman, controller REST API konten publik & admin konten/sekolah/guru, serta pengujian API terkait.

## Modul Tanggung Jawab
- Database schema, relasi, index, dan seeder.
- REST API konten publik dan CMS administrator.

## File yang Menjadi Tanggung Jawab
- `backend/database/migrations/*.php`
- `backend/database/seeders/DatabaseSeeder.php`, `backend/database/seeders/InitialDataSeeder.php`
- `backend/app/Models/*.php`
- `backend/app/Http/Controllers/Controller.php`
- `backend/app/Http/Controllers/Api/PublicContentController.php`
- `backend/app/Http/Controllers/Api/Admin/AdminDashboardController.php`
- `backend/app/Http/Controllers/Api/Admin/AdminSchoolController.php`
- `backend/app/Http/Controllers/Api/Admin/AdminTeacherController.php`
- `backend/app/Http/Controllers/Api/Admin/AdminContentController.php`
- `backend/tests/Feature/PublicAndAdminContentTest.php`

## Instruksi Pengerjaan / Pemeriksaan
1. Periksa seluruh migrasi dengan menjalankan `php artisan migrate:fresh --seed` (uji di SQLite dan MySQL XAMPP).
2. Pastikan relasi foreign key (`school_profiles`, `majors`, `teachers`, `activities`, `galleries`, `registrations`) konsisten dan tidak mengandung jenjang SMA.
3. Uji seluruh endpoint `/api/v1/public/*` dan `/api/v1/admin/*` (khususnya konten, sekolah, dan guru).
4. Jangan menaruh kredensial nyata atau data siswa riil ke dalam seeder.

## Checklist Pengujian
- [ ] `php artisan migrate:fresh --seed` berhasil tanpa error.
- [ ] `php artisan test --filter=PublicAndAdminContentTest` lulus.
- [ ] Berita berstatus `draft` tidak muncul di `/api/v1/public/news`.
- [ ] CRUD jurusan SMK, fasilitas, guru, berita, agenda, dan galeri teruji.

## Kriteria Penyelesaian
Database terstruktur rapi, migrasi & seeder bersih, dan seluruh endpoint konten publik maupun admin teruji.

## Panduan Commit & Push GitHub
```bash
git switch main
git pull origin main
git switch -c feature/noval-backend
git add backend/database backend/app/Models backend/app/Http/Controllers/Api/PublicContentController.php backend/app/Http/Controllers/Api/Admin/AdminDashboardController.php backend/app/Http/Controllers/Api/Admin/AdminSchoolController.php backend/app/Http/Controllers/Api/Admin/AdminTeacherController.php backend/app/Http/Controllers/Api/Admin/AdminContentController.php backend/tests/Feature/PublicAndAdminContentTest.php
git commit -m "basis data: melengkapi migrasi, model, seeder, dan API konten sekolah"
git push -u origin feature/noval-backend
```
