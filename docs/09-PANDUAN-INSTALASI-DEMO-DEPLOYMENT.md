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

## 3. Catatan Deployment Produksi & Auto-Deploy GitHub Actions

Proyek ini mendukung pemisahan domain frontend (`https://bione.sibm5.karyakreasi.id`) dan backend (`https://bebione.sibm5.karyakreasi.id`) dengan alur auto-deploy pada [.github/workflows/deploy.yml](../.github/workflows/deploy.yml) setiap kali ada `push` ke branch `main`.

1. **Pengaturan Awal Hosting Panel (`panel.nfacademy.id` — Webmin/Virtualmin):**
   - **Backend (`bebione`):**
     - Buat database MySQL di panel Virtualmin, lalu buat file `backend/.env` langsung di server (jangan pernah menaruh `.env` ke GitHub) dengan `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://bebione.sibm5.karyakreasi.id`, `CORS_ALLOWED_ORIGINS=https://bione.sibm5.karyakreasi.id`, serta kredensial `DB_*` produksi.
     - Arahkan DocumentRoot domain backend di Virtualmin (`Server Configuration -> Website Options`) ke folder `public` (`public_html/public`) agar `.env` dan `storage/app/private/` tidak dapat diakses dari web publik.
     - Pada deploy pertama di server, jalankan `php artisan key:generate --force`, `php artisan migrate --seed --force` (atau atur `SEED_DEMO_PASSWORD` lalu nonaktifkan akun uji setelah siap), dan `php artisan storage:link`.
   - **Frontend (`bione`):**
     - Hasil `npm run build` (`frontend/dist/`) sudah menyertakan `.htaccess` untuk fallback routing React Router (`/profil`, `/guru`, `/masuk`, dll.).

2. **Konfigurasi GitHub Secrets (`Settings -> Secrets and variables -> Actions`):**
   - `FRONTEND_FTP_SERVER` -> host FTP domain frontend (`bione.sibm5.karyakreasi.id`)
   - `FRONTEND_FTP_USERNAME` -> username akun hosting frontend
   - `FRONTEND_FTP_PASSWORD` -> password akun hosting frontend
   - `BACKEND_FTP_SERVER` -> host FTP domain backend (`bebione.sibm5.karyakreasi.id`)
   - `BACKEND_FTP_USERNAME` -> username akun hosting backend
   - `BACKEND_FTP_PASSWORD` -> password akun hosting backend
   - *(Opsional jika SSH aktif di server)* `BACKEND_SSH_HOST`, `BACKEND_SSH_PASSWORD`, serta Repository Variables `FTP_PROTOCOL` (`ftps` atau `ftp`), `FRONTEND_FTP_DIR`, `BACKEND_FTP_DIR`, `BACKEND_SSH_PATH`.

3. **Backup & Rollback:**
   - Jadwalkan dump database harian (`mysqldump`) dan cadangan folder `backend/storage/app/`.
   - Simpan tag rilis sebelum deploy agar rollback dapat dilakukan ke commit stabil sebelumnya.
