# Instruksi Proyek BI ONE

Dokumen ini menjadi pedoman kerja otomatis untuk seluruh pengembang dan asisten pengembangan yang membuka repository **BI ONE — Bina Ikhwani One** (*One School. One Platform. One Future.*).

---

## 1. Identitas & Ruang Lingkup Proyek

- **Nama Platform:** BI ONE — Bina Ikhwani One
- **Cakupan Resmi:** **SMP Bina Ikhwani Bogor** dan **SMK Bina Ikhwani Bogor** (PPDB terpadu serta portal informasi sekolah).
- **Batasan Fakta Sekolah:**
  - Jangan memasukkan jenjang di luar cakupan (seperti SMA).
  - Jangan mengarang data sekolah yang belum terverifikasi (nama kepala sekolah, guru, akreditasi, kompetensi keahlian aktif, jadwal PPDB, kontak, maupun foto resmi).
  - Jangan menampilkan teks pengembangan, placeholder, dummy, contoh, atau keterangan internal pada antarmuka publik maupun dashboard pengguna.

---

## 2. Arsitektur & Teknologi

- **Backend (`backend/`):** Laravel 11 REST API + Laravel Sanctum (`php artisan serve --port=8000`, `php artisan test`).
- **Frontend (`frontend/`):** React 19 + Vite + Tailwind CSS v4 (`npm run dev`, `npm run lint`, `npm run build`).
- **Database:** MySQL / MariaDB (XAMPP) atau SQLite lokal dengan migrasi & seeder pada `backend/database/`.
- **Dokumentasi & Paket Kerja:**
  - Standar kualitas & aturan kerja lengkap: `PANDUAN_PENGEMBANGAN.md`
  - Spesifikasi teknis, ERD, API, & panduan demo: `docs/`
  - Pembagian tugas dan batas kepemilikan file tim: `contrib-packages/`
  - Laporan dan skenario pengujian: `tests/`

---

## 3. Pembagian Branch & Area Tim

Setiap perubahan harus dikerjakan di branch masing-masing sesuai pembagian tugas tim, lalu diajukan melalui Pull Request ke `main` untuk direview Project Manager (**Riez Rafa Roro**):

| Anggota | Branch Resmi | Area Tanggung Jawab |
|---|---|---|
| **Riez Rafa Roro** *(PM & Full Stack Lead)* | `feature/riez-project-integration` | Arsitektur, integrasi lintas modul, review PR, komponen & layout bersama, kontrol kualitas akhir |
| **Syahid Thoriq Abdul Aziz** | `feature/syahid-frontend` | Halaman publik React (`frontend/src/pages/public/`), responsivitas, & aksesibilitas antarmuka |
| **Noval Maulani** | `feature/noval-backend` | Database, migrasi, model, seeder, API publik, & endpoint CMS admin |
| **Muhamad Ikrom** | `feature/ikrom-documentation-qa` | Dokumentasi teknis (`docs/`), validasi data resmi sekolah, & QA (`tests/`) |
| **Muhamad Irfan Pratama** | `feature/irfan-auth-ppdb` | Autentikasi Sanctum, `RoleMiddleware`, alur PPDB privat, & portal guru |

---

## 4. Aturan Git, Penulisan Commit, & Keamanan Wajib

1. **Koordinasi `main` & larangan force push:** kerjakan tugas pada branch masing-masing (`feature/...`) melalui Pull Request ke `main`, kecuali atas persetujuan dan giliran resmi Project Manager (**Riez Rafa Roro**) untuk push terkoordinasi ke `main`. Dilarang melakukan force push atau mengubah riwayat commit.
2. **Hormati batas kepemilikan file:** jangan menimpa atau menghapus pekerjaan anggota lain; koordinasikan perubahan pada file lintas modul bersama Riez.
3. **Aturan Wajib Penulisan Commit Git:** seluruh pesan commit wajib memakai Bahasa Indonesia yang natural, singkat, jelas, dan profesional dengan format:
   - `fitur: [penjelasan perubahan]`
   - `perbaikan: [penjelasan perbaikan]`
   - `tampilan: [penjelasan perubahan UI]`
   - `dokumen: [penjelasan dokumentasi]`
   - `pengujian: [penjelasan pengujian]`
   - `database: [penjelasan perubahan database]`
   - `integrasi: [penjelasan integrasi]`
   - *Contoh:* `fitur: menambahkan halaman profil sekolah`, `perbaikan: memperbaiki validasi formulir pendaftaran`, `tampilan: merapikan navigasi halaman publik`, `dokumen: memperbarui panduan instalasi`, `pengujian: menambahkan pengujian autentikasi`.
   - *Larangan:* jangan memakai kata generik (`update`, `fix`, `done`, `final`), kalimat terlalu panjang, bahasa Inggris bila padanan Bahasa Indonesia sudah jelas, atau pesan yang tidak mencerminkan perubahan sebenarnya. Setiap commit harus mencerminkan pekerjaan nyata anggota terkait; dilarang membuat commit palsu atau mengubah identitas penulis commit.
4. **Dilarang keras memasukkan rahasia atau data sensitif ke repository:** jangan commit `.env`, file `*.sqlite`, `node_modules/`, `vendor/`, `frontend/dist/`, token, kata sandi pribadi, atau berkas unggahan privat PPDB (`backend/storage/app/private/`).
5. **Larangan penyebutan alat bantu internal:** jangan menyebut alat bantu internal dalam kode, komentar, UI, commit, Pull Request, maupun dokumentasi publik.

---

## 5. Standar Kualitas, Keamanan Kode, & Verifikasi

- **Antarmuka:** Ikuti token desain di `frontend/src/styles/tokens.css`, jaga responsivitas desktop/tablet/mobile, penuhi aksesibilitas dasar (kontras, label form, navigasi keyboard, `alt` gambar), serta sediakan `loading`, `empty`, dan `error state`.
- **Keamanan Backend:** Terapkan otorisasi di sisi server (`RoleMiddleware` dan verifikasi kepemilikan anti-IDOR untuk dokumen privat PPDB). Jangan hanya mengandalkan penyembunyian menu di UI.
- **Verifikasi Wajib Sebelum Commit / PR:**
  - `cd backend && php artisan test` (seluruh pengujian lulus).
  - `cd frontend && npm run lint && npm run build` (0 error lint dan build berhasil).
  - Periksa `git status` dan `git diff` agar hanya file sesuai tugas yang ikut tersimpan.
