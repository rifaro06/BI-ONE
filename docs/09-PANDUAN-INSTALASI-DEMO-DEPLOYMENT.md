# Panduan Instalasi, Demo, dan Deployment — BI ONE

---

## 1. Persiapan Database MySQL (XAMPP)

Selain mode SQLite bawaan pengembangan cepat, proyek kompatibel dengan MySQL/MariaDB XAMPP:

1. Jalankan modul **MySQL** dari XAMPP Control Panel.
2. Buat database baru bernama `bi_one` (collation `utf8mb4_unicode_ci`).
3. Pada `backend/.env`, sesuaikan:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=bi_one
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. Jalankan migrasi dan seeder:
   ```bash
   cd backend
   php artisan migrate:fresh --seed
   ```

---

## 2. Skenario Demo Presentasi End-to-End

1. **Halaman Publik (`/`):**
   - Tunjukkan identitas terpadu SMP & SMK Bina Ikhwani Bogor, berita, pengumuman, agenda, dan galeri.
   - Buka `/profil` dan ubah tab antara **Jenjang SMP** dan **Jenjang SMK** untuk menampilkan identitas, sejarah, visi, misi, serta kontak masing-masing jenjang.
   - Buka `/program` untuk menunjukkan program SMP dan kompetensi keahlian SMK.
   - Buka `/guru`, uji filter unit (`SMP`/`SMK`/`Lintas Unit`) dan pencarian.
2. **Registrasi & Alur PPDB Calon Siswa (`/daftar` -> `/siswa/dashboard`):**
   - Daftar akun calon siswa baru di `/daftar`.
   - Buka `/siswa/formulir`, pilih jenjang **SMK** (tunjukkan pilihan kompetensi keahlian muncul), isi biodata, lalu klik **Simpan Draf**.
   - Buka `/siswa/dokumen`, unggah berkas wajib (`KK`, `Akta Kelahiran`, `Rapor`, `Pas Foto 3x4`), lalu buka **Lihat File** untuk menunjukkan berkas tersimpan secara privat (terotorisasi).
   - Kembali ke `/siswa/formulir` dan klik **Kirim Pendaftaran Final** hingga terbit nomor pendaftaran `PPDB-YYYY-XXXX` dan status berubah menjadi `Menunggu Verifikasi`.
3. **Verifikasi Panitia / Administrator (`/masuk` sebagai `admin@binaikhwani.sch.id`):**
   - Buka `/admin/dashboard` untuk melihat peningkatan statistik pendaftar.
   - Buka `/admin/ppdb`, klik **Detail & Verifikasi** pendaftar terbaru.
   - Klik **Pratinjau** pada dokumen pendaftar, ubah status dokumen menjadi `Valid` atau `Minta Revisi`, lalu perbarui status pendaftaran (mis. `Sedang Diproses` atau `Diterima`) dan tunjukkan riwayat tercatat otomatis.
   - Kembali ke `/siswa/pengumuman` untuk menunjukkan tampilan ringkasan siap cetak.
4. **Portal Dewan Guru (`/masuk` sebagai `guru@binaikhwani.sch.id`):**
   - Perbarui profil pribadi guru di `/guru/dashboard`. (Catatan: profil guru bawaan seeder berstatus `inactive` sehingga halaman publik `/guru` hanya menampilkan guru resmi yang diaktifkan oleh Administrator.)

---

## 3. Catatan Deployment Produksi

1. **Backend Laravel:**
   - Set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_URL=https://domain-anda`.
   - Arahkan web server root (Nginx/Apache) ke `backend/public/`. Pastikan `backend/storage/app/private/` berada di luar web root.
   - Jalankan `php artisan config:cache`, `php artisan route:cache`, `php artisan storage:link`.
2. **Frontend React:**
   - Set `VITE_API_BASE_URL=https://api.domain-anda/api/v1` (atau `/api/v1` jika satu domain dengan reverse proxy).
   - Jalankan `npm run build` dan sajikan isi `frontend/dist/`.
3. **Backup & Rollback:**
   - Jadwalkan dump database harian (`mysqldump bi_one`) dan cadangan folder `backend/storage/app/`.
   - Simpan tag rilis sebelum deploy agar rollback dapat dilakukan ke commit stabil sebelumnya.
