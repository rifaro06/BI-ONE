# Strategi Keamanan, Validasi, Testing, dan Deployment — BI ONE

---

## 1. Strategi Keamanan & Validasi (Perbaikan Celah Repo Lama)

| Risiko / Celah di Repo Lama | Solusi Wajib di BI ONE |
|---|---|
| Dokumen KK/Ijazah disimpan di `Storage::disk('public')` | Simpan seluruh berkas PPDB ke **`storage/app/private/ppdb/`** (`local`/private disk). Tidak pernah di-expose via symlink `public/storage`. |
| `/cek-status` dan `/cetak` terbuka publik tanpa login | Status & bukti pendaftaran hanya diakses lewat endpoint `/api/v1/ppdb/*` setelah login sebagai pemilik akun (`student`) atau panitia (`admin`). |
| Route admin tanpa pembatasan role (`auth` saja) | Terapkan `RoleMiddleware` (`role:student`, `role:teacher`, `role:admin`) di setiap grup route API + Laravel Policy per resource (`user_id === auth()->id()`). |
| Nama file upload rawan tabrakan atau path traversal | Simpan nama acak (`Str::uuid()`) dengan ekstensi tervalidasi dari MIME asli server (`finfo`), batas `<= 2 MB`, hanya `pdf,jpg,jpeg,png` untuk PPDB dan `jpg,jpeg,png,webp` untuk gambar konten/guru. |
| Password seeder statis (`password123`) & data pribadi siswa | Seeder pengembangan hanya membuat akun uji dummy yang jelas ditandai untuk lingkungan lokal; kredensial produksi dikonfigurasi lewat environment/artisan command aman. |
| Brute-force login/registrasi & kebocoran error | Terapkan `throttle` rate-limiting pada `/auth/login` & `/auth/register`; nonaktifkan `APP_DEBUG=true` di produksi; jangan tampilkan stack trace/query SQL pada response JSON. |
| XSS & SQL Injection | Gunakan Eloquent query builder / parameter binding, React auto-escaping (hindari `dangerouslySetInnerHTML` tanpa sanitasi), serta validasi ketat via Laravel `FormRequest`. |

---

## 2. Strategi Testing

### 2.1 Backend Automated Tests (`backend/tests/Feature/`)
1. **Auth & Role Access Test:** registrasi calon siswa, login tiap role, penolakan `401` tanpa token, penolakan `403` lintas role (mis. `student` mengakses `/admin/*`, `teacher` mengubah profil guru lain).
2. **PPDB Flow & Transaction Test:** simpan draf, validasi wajib `major_id` saat pilih `SMK` (dan ditolak jika `SMP` tetapi mengirim jurusan tidak valid, atau dikosongkan otomatis), submit final menghasilkan nomor `PPDB-YYYY-XXXX` unik, transaksi DB konsisten.
3. **Private Upload & Anti-IDOR Test:** upload PDF/JPG valid, penolakan file `> 2 MB` atau MIME terlarang (mis. `.php`/`.exe`), siswa A mendapat `403` saat mengakses berkas siswa B, admin berhasil memverifikasi dokumen dan mencatat `registration_status_histories`.
4. **Public & Admin CMS Test:** hanya artikel/pengumuman `published` yang tampil di endpoint publik; CRUD admin berita, agenda, kegiatan, galeri, fasilitas, guru, dan profil SMP/SMK.

### 2.2 Frontend & Integration Tests
1. **Static & Build Check:** `npm run lint` dan `npm run build` bebas error TypeScript/ESLint/Vite.
2. **Component & API Integration Test:** pengujian form registrasi, validasi field PPDB (toggle `SMP` vs `SMK`), tampilan `loading`, `empty`, dan `error` state.
3. **UAT & Responsive Audit:** verifikasi seluruh halaman di viewport desktop (`1440px`), tablet (`768px`), dan mobile (`390px`) serta navigasi keyboard & kontras.

---

## 3. Strategi Dokumentasi & Deployment

### 3.1 Lingkungan Lokal (XAMPP + Vite)
1. Database dibuat di MariaDB/MySQL XAMPP (`bi_one`), konfigurasi koneksi di `backend/.env` (berdasar `backend/.env.example`).
2. Backend dijalankan melalui `php artisan serve --port=8000` (atau VirtualHost Apache XAMPP), `php artisan migrate --seed`, dan `php artisan storage:link` (hanya untuk aset publik berita/galeri/guru/fasilitas).
3. Frontend dijalankan di `frontend/` dengan `npm run dev` (proxy `/api` ke `http://127.0.0.1:8000` melalui `vite.config.js`).

### 3.2 Target Produksi / Demo
1. Build frontend (`npm run build` di `frontend/dist/`) dapat disajikan terpisah (static hosting + CORS ke API) atau disalin/dilayani melalui web server Nginx/Apache bersama backend Laravel di subdomain/domain yang sama.
2. Pastikan `storage/app/private` berada di luar web root (`public/`), aktifkan HTTPS, set `APP_ENV=production` & `APP_DEBUG=false`, dan jadwalkan backup rutin database MySQL + direktori `storage/app/`.
3. **Checklist Dokumentasi Akhir (Tahap 07):** `README.md` publik (netral, bebas penyebutan alat bantu internal), panduan instalasi lokal, panduan pengguna per role (Calon Siswa, Guru, Admin), dokumentasi API final (Postman/Markdown), dan catatan deployment/rollback.
