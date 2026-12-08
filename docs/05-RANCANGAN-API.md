# Rancangan REST API — BI ONE

- **Base URL:** `/api/v1`
- **Format:** `application/json` (kecuali unggah dokumen/gambar menggunakan `multipart/form-data`, dan streaming berkas privat mengembalikan binary file inline).
- **Autentikasi:** `Authorization: Bearer <token>` (Laravel Sanctum).

---

## 1. Standar Format Response & Error

### Sukses Tunggal / List
```json
{
  "success": true,
  "message": "Data berhasil dimuat.",
  "data": {}
}
```

### Sukses Paginasi
```json
{
  "success": true,
  "data": [],
  "meta": {
    "current_page": 1,
    "last_page": 5,
    "per_page": 9,
    "total": 42
  }
}
```

### Error Validasi (`422`) / Akses (`401`, `403`) / Tidak Ditemukan (`404`)
```json
{
  "success": false,
  "message": "Validasi gagal.",
  "errors": {
    "nisn": ["NISN harus berjumlah tepat 10 digit angka."]
  }
}
```

---

## 2. Daftar Endpoint API

### A. Autentikasi (`/api/v1/auth`)
| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| `POST` | `/auth/register` | Publik | Registrasi akun **Calon Siswa** (`name`, `email`, `phone`, `password`, `password_confirmation`) |
| `POST` | `/auth/login` | Publik | Login semua peran (`student`, `teacher`, `admin`), mengembalikan `token` dan objek `user` |
| `POST` | `/auth/logout` | Terautentikasi | Mencabut token aktif saat ini |
| `GET` | `/auth/me` | Terautentikasi | Mengambil profil akun & role user yang sedang login |
| `PUT` | `/auth/me` | Terautentikasi | Memperbarui nama/telepon/password akun sendiri |

### B. Konten Publik (`/api/v1/public`) — Tanpa Login
| Method | Endpoint | Query / Parameter | Fungsi |
|---|---|---|---|
| `GET` | `/public/home` | - | Agregasi ringkas untuk Beranda (profil SMP & SMK, jurusan SMK, 3 berita terbaru, agenda terdekat, 6 foto galeri) |
| `GET` | `/public/profiles` | `?level=SMP\|SMK` | Profil lengkap sekolah SMP dan SMK terpisah |
| `GET` | `/public/majors` | - | Daftar kompetensi keahlian aktif SMK |
| `GET` | `/public/teachers` | `?unit=SMP\|SMK\|UMUM&search=&page=` | Direktori guru aktif dengan filter unit |
| `GET` | `/public/facilities` | `?level=SMP\|SMK&category=` | Daftar fasilitas sekolah |
| `GET` | `/public/activities` | `?level=&category=&page=` | Daftar kegiatan sekolah |
| `GET` | `/public/galleries` | `?activity_id=&page=` | Katalog galeri dokumentasi foto |
| `GET` | `/public/events` | `?level=&status=&page=` | Jadwal agenda dan event |
| `GET` | `/public/news` | `?category=&search=&page=` | Daftar berita terbit (`published`) |
| `GET` | `/public/news/{slug}` | `slug` | Detail artikel berita + berita terkait |
| `GET` | `/public/announcements` | `?audience=public\|ppdb&page=` | Daftar pengumuman terbit |

### C. Layanan PPDB Calon Siswa (`/api/v1/ppdb`) — Wajib `role:student`
| Method | Endpoint | Body / Parameter | Fungsi |
|---|---|---|---|
| `GET` | `/ppdb/my-registration` | - | Mengambil data pendaftaran, daftar berkas, dan riwayat status milik siswa login |
| `POST` | `/ppdb/my-registration` | Biodata, wali, asal sekolah, `school_profile_id`, `major_id` (jika SMK), `action=draft\|submit` | Menyimpan draf atau mengirim pendaftaran final (otomatis terbit `PPDB-YYYY-XXXX` saat `submit`) |
| `POST` | `/ppdb/documents` | `multipart/form-data`: `document_type`, `file` (PDF/JPG/PNG `<= 2 MB`) | Mengunggah atau mengganti dokumen persyaratan ke **private storage** |
| `GET` | `/ppdb/documents/{documentId}/file` | `documentId` | Mengunduh/preview dokumen milik sendiri (Policy menolak `403` jika bukan miliknya) |
| `GET` | `/ppdb/summary` | - | Data terstruktur ringkasan bukti pendaftaran untuk cetak/PDF sisi klien |

### D. Portal Guru (`/api/v1/teacher`) — Wajib `role:teacher`
| Method | Endpoint | Body / Parameter | Fungsi |
|---|---|---|---|
| `GET` | `/teacher/profile` | - | Mengambil profil guru yang tertaut ke `auth()->id()` |
| `POST` / `PUT` | `/teacher/profile` | `name`, `subject`, `position`, `education`, `bio`, `contact_email`, `photo` (opsional `multipart/form-data`) | Memperbarui profil pribadi milik sendiri |

### E. Panel Administrator (`/api/v1/admin`) — Wajib `role:admin`
| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/admin/dashboard` | Statistik pendaftar (total, SMP, SMK, per status) & aktivitas terbaru |
| `GET` | `/admin/ppdb/registrations` | Daftar pendaftar + filter `level` (`SMP`/`SMK`), `status`, `search`, paginasi |
| `GET` | `/admin/ppdb/registrations/{id}` | Detail lengkap pendaftar, daftar berkas, dan riwayat status |
| `GET` | `/admin/ppdb/documents/{documentId}/file` | Preview/unduh berkas privat pendaftar secara terotorisasi |
| `PATCH` | `/admin/ppdb/documents/{documentId}/verify` | Memperbarui `verification_status` (`verified` / `revision_needed`) + `review_notes` |
| `PATCH` | `/admin/ppdb/registrations/{id}/status` | Memperbarui status seleksi + mencatat otomatis ke `registration_status_histories` |
| `GET/PUT` | `/admin/school-profiles/{id}` | Mengelola profil SMP dan SMK |
| `CRUD` | `/admin/majors` | Mengelola program/jurusan SMK |
| `CRUD` | `/admin/teachers` | Mengelola data guru (serta pembuatan/penautan akun guru) |
| `CRUD` | `/admin/facilities` | Mengelola data fasilitas |
| `CRUD` | `/admin/activities` | Mengelola kegiatan |
| `POST/DELETE` | `/admin/galleries` | Mengelola foto galeri |
| `CRUD` | `/admin/events` | Mengelola agenda/event |
| `CRUD` | `/admin/news` | Mengelola artikel berita (Draf/Terbit) |
| `CRUD` | `/admin/announcements` | Mengelola pengumuman (Draf/Terbit) |
