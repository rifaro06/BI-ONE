# Paket Kontribusi 02 — Syahid Thoriq Abdul Aziz

- **Peran:** Frontend Developer (Website Publik) & Evaluasi Antarmuka
- **Usulan Branch:** `feature/syahid-frontend`

## Deskripsi Tugas
Mengelola, mengevaluasi, dan menyempurnakan seluruh halaman website publik BI ONE untuk jenjang **SMP dan SMK Bina Ikhwani Bogor**, termasuk responsivitas desktop/tablet/mobile dan konsistensi dengan Design System.

## Modul Tanggung Jawab
- Seluruh halaman publik di bawah `PublicLayout` (12 halaman).
- Pengujian tampilan, loading/empty/error state, serta aksesibilitas antarmuka publik.

## File yang Menjadi Tanggung Jawab
- `frontend/src/pages/public/HomePage.jsx`
- `frontend/src/pages/public/ProfilePage.jsx`
- `frontend/src/pages/public/ProgramPage.jsx`
- `frontend/src/pages/public/TeachersPage.jsx`
- `frontend/src/pages/public/FacilitiesPage.jsx`
- `frontend/src/pages/public/ActivitiesPage.jsx`
- `frontend/src/pages/public/NewsPage.jsx`
- `frontend/src/pages/public/NewsDetailPage.jsx`
- `frontend/src/pages/public/AgendaPage.jsx`
- `frontend/src/pages/public/GalleryPage.jsx`
- `frontend/src/pages/public/ContactPage.jsx`
- `frontend/src/pages/public/PpdbInfoPage.jsx`

## Instruksi Pengerjaan / Pemeriksaan
1. Jalankan backend (`php artisan serve`) dan frontend (`npm run dev`).
2. Periksa seluruh 12 halaman publik pada ukuran layar desktop (`1440px`), tablet (`768px`), dan mobile (`390px`).
3. Pastikan tidak ada tulisan "SMA", tidak ada horizontal scroll di mobile, dan semua gambar/tautan berfungsi.
4. Jangan mengubah file backend, modul PPDB/Auth, atau file router bersama tanpa koordinasi Riez.

## Checklist Pengujian
- [ ] Tab jenjang `SMP` dan `SMK` di `/profil` berganti dengan benar.
- [ ] Pencarian dan filter unit di `/guru` dan `/berita` berfungsi terhadap API.
- [ ] Modal pratinjau foto di `/galeri` bisa ditutup lewat tombol dan tombol `Escape`.
- [ ] `npm run lint` dan `npm run build` berjalan bersih setelah perubahan.

## Kriteria Penyelesaian
Seluruh halaman publik tampil rapi, responsif, terhubung ke data API nyata, serta lolos pemeriksaan kontras dan aksesibilitas dasar.

## Panduan Commit & Push GitHub
```bash
git switch main
git pull origin main
git switch -c feature/syahid-frontend
git add frontend/src/pages/public
git commit -m "desain: menyempurnakan tampilan dan responsivitas halaman website publik"
git push -u origin feature/syahid-frontend
```
