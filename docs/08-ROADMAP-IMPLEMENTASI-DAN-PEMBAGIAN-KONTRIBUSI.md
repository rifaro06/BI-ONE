# Roadmap Implementasi dan Rencana Pembagian Kontribusi — BI ONE

- **Prinsip Eksekusi:** Seluruh aplikasi dibangun dan diintegrasikan terlebih dahulu dalam satu workspace utama (`BI-ONE`) di bawah kendali Project Manager (**Riez Rafa Roro**). Setelah seluruh fitur terintegrasi dan lolos pengujian, pekerjaan disusun menjadi paket kontribusi nyata untuk 5 anggota.

---

## 1. Roadmap Implementasi Bertahap (Lanjutan Blueprint Ini)

| Tahap | Fokus Pekerjaan | Output & Gerbang Persetujuan |
|---|---|---|
| **Tahap 01–02 (Saat Ini — Selesai Draf Blueprint)** | Finalisasi ruang lingkup `SMP & SMK`, SRS, sitemap, user flow, arsitektur, ERD 13 tabel, kontrak API, design system, keamanan, dan strategi QA. | Dokumen `docs/00` s.d. `docs/08` disetujui Riez (beserta keputusan minor atas konfirmasi data sekolah). |
| **Tahap 03 — Persiapan Teknis** | Setup monorepo lokal: inisialisasi `backend/` (Laravel 11/12 + Sanctum + koneksi MySQL/MariaDB), inisialisasi `frontend/` (React + Vite + Tailwind + `tokens.css`), konfigurasi `.gitignore`, `.env.example`, CORS, serta verifikasi `healthcheck` API <-> Frontend. | Bukti API `/api/v1/health` merespons JSON dan React dev server berjalan lancar. |
| **Tahap 04A — Fondasi DB & Auth** | Buat seluruh 13 migrasi + model + relasi + seeder referensi aman (`verification_status`), implementasi `AuthController` (Register Siswa, Login, Logout, `/me`) dan `RoleMiddleware`. | Migrasi bersih tanpa error + feature test auth & role lulus. |
| **Tahap 04B — Backend Konten & PPDB** | Implementasi endpoint publik (`/public/*`), layanan PPDB siswa (draft/submit, nomor otomatis, upload privat, riwayat), profil guru (`/teacher/profile`), dan endpoint admin (`/admin/*` PPDB & CMS). | Seluruh feature test backend & validasi upload/anti-IDOR lulus. |
| **Tahap 04C — Frontend Layout, Publik & Auth** | Bangun `tokens.css`, komponen bersama (`Button`, `StatusBadge`, `Stepper`, `Modal`, `StateFeedback`), `PublicLayout`, navigasi desktop/mobile, halaman publik (Beranda, Profil SMP/SMK, Program, Guru, Fasilitas, Kegiatan, Berita, Agenda, Galeri, Kontak, Info PPDB), serta Login/Register. | Build bersih, responsif `1440/768/390px`, terhubung ke API publik. |
| **Tahap 04D — Frontend Portal Siswa, Guru, & Admin** | Implementasi Dashboard Siswa (formulir bertahap, upload & revisi dokumen, riwayat status, cetak ringkasan), Dashboard Admin (overview, tabel pendaftar, verifikasi dokumen privat, CMS konten & guru), serta Dashboard Guru (edit profil mandiri). | Seluruh alur end-to-end 4 role berjalan terintegrasi. |
| **Tahap 05–06 — Pengujian & Perbaikan** | Jalankan seluruh test backend (`php artisan test`), lint/build frontend, uji skenario API/Postman, uji responsivitas, aksesibilitas, dan perbaikan seluruh bug hingga tidak ada isu kritis. | Laporan QA terdokumentasi dengan bukti hasil uji aktual. |
| **Tahap 07 — Finalisasi & Paket Kontribusi** | Rapikan kode, lengkapi `README.md` publik (tanpa menyebut alat internal), panduan instalasi/penggunaan, persiapan demo/deployment, serta susun folder `contrib-packages/` untuk 5 anggota. | Proyek siap demo, serah terima, dan siap dikontribusikan anggota melalui branch/PR masing-masing. |

---

## 2. Rencana Pembagian Paket Kontribusi (Disusun Setelah Proyek Selesai — Tahap 07)

Sesuai Master Prompt Bagian 7 dan 10, setiap anggota menerima paket kerja nyata yang mencakup daftar file kepemilikan (tanpa tumpang tindih file antaranggota), tujuan, panduan pemeriksaan/testing, dan instruksi Git (`AGENTS.md` & `PANDUAN_PENGEMBANGAN.md`). Atribusi hanya mencatat pekerjaan yang benar-benar dikerjakan, diperiksa, atau divalidasi oleh masing-masing anggota:

| Kelompok | Anggota & Peran | Area Kepemilikan di Paket Kontribusi | Target Branch Awal |
|---|---|---|---|
| **1** | **Riez Rafa Roro** *(PM, Arsitektur, Integrasi)* | `AGENTS.md`, `PANDUAN_PENGEMBANGAN.md`, `README.md`, `docs/keputusan/`, konfigurasi root/env, `frontend/src/router/`, `frontend/src/styles/tokens.css`, komponen & layout bersama (`components/common/`, `components/layout/`), review & integrasi PR. | `feature/riez-project-integration` |
| **2** | **Syahid Thoriq Abdul Aziz** *(Frontend Website Publik)* | Halaman publik di `frontend/src/pages/public/` (Beranda, Profil SMP/SMK, Program, Guru, Fasilitas, Kegiatan, Berita, Agenda, Galeri, Kontak, Info PPDB), `publicService.js`, serta uji responsivitas & aksesibilitas publik. | `feature/syahid-frontend` |
| **3** | **Noval Maulani** *(Backend, Database, API Konten)* | `backend/database/migrations/`, `backend/database/seeders/`, `backend/app/Models/`, `PublicContentController`, `AdminSchoolController`, `AdminTeacherController`, `AdminContentController`, serta test API konten & integrasi database. | `feature/noval-backend` |
| **4** | **Muhamad Ikrom** *(Analisis, SRS, Dokumentasi, QA)* | `docs/00`–`08` (SRS final, verifikasi status data sekolah, dokumentasi API, panduan pengguna), `tests/` (skenario uji, Postman collection, laporan hasil QA & validasi konten sekolah). | `feature/ikrom-documentation-qa` |
| **5** | **Muhamad Irfan Pratama** *(Autentikasi, Hak Akses, PPDB)* | `AuthController`, `RoleMiddleware`, `PpdbStudentController`, `AdminPpdbController`, `TeacherProfileController`, Policy kepemilikan/upload privat, serta halaman frontend `pages/auth/`, `pages/student/`, `pages/teacher/`, dan panel PPDB di `pages/admin/`. | `feature/irfan-auth-ppdb` |
