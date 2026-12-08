# Rancangan Database dan ERD — BI ONE

- **DBMS:** MySQL / MariaDB (`InnoDB`, `utf8mb4_unicode_ci`)
- **Acuan:** ERD 11 tabel dari SRS v1.0 & Project Plan, disempurnakan dengan tabel `majors` dan `facilities` dari kebutuhan Master Prompt & repo terdahulu, serta dikoreksi dari `SMP & SMA` menjadi **`SMP` dan `SMK`**.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o| teachers : "akun_guru"
    users ||--o| registrations : "akun_calon_siswa"
    users ||--o{ news_articles : "mengelola"
    users ||--o{ announcements : "mengelola"
    users ||--o{ registration_status_histories : "mengubah_status"

    school_profiles ||--o{ majors : "memiliki_jurusan_smk"
    school_profiles ||--o{ teachers : "unit_mengajar"
    school_profiles ||--o{ facilities : "fasilitas_jenjang"
    school_profiles ||--o{ activities : "kegiatan_jenjang"
    school_profiles ||--o{ events : "agenda_jenjang"
    school_profiles ||--o{ news_articles : "berita_jenjang"
    school_profiles ||--o{ announcements : "pengumuman_jenjang"
    school_profiles ||--o{ registrations : "pilihan_jenjang"

    majors ||--o{ registrations : "jurusan_smk"
    activities ||--o{ galleries : "dokumentasi_foto"
    registrations ||--o{ registration_documents : "berkas_persyaratan"
    registrations ||--o{ registration_status_histories : "riwayat_status"
```

---

## 2. Daftar Tabel (13 Tabel Relasional Utama + Tabel Bawaan Laravel)

Mengacu pada syarat minimum 11 tabel pada SRS & Project Plan, rancangan mempertahankan 11 tabel inti dari SRS dan menambahkan 2 tabel spesifik cakupan BI ONE (`majors` untuk kompetensi keahlian SMK dan `facilities` untuk halaman Fasilitas):

### 2.1 `users` (Akun & Peran Pengguna)
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK AUTO_INCREMENT` | ID unik pengguna |
| `name` | `VARCHAR(100) NOT NULL` | Nama lengkap |
| `email` | `VARCHAR(150) UNIQUE NOT NULL` | Email login unik |
| `phone` | `VARCHAR(25) NULL` | Nomor WhatsApp / telepon aktif |
| `password` | `VARCHAR(255) NOT NULL` | Password ter-hash (`bcrypt`) |
| `role` | `ENUM('student','teacher','admin') NOT NULL DEFAULT 'student'` | Hak akses pengguna |
| `is_active` | `BOOLEAN NOT NULL DEFAULT TRUE` | Status aktif akun |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

### 2.2 `school_profiles` (Profil SMP & SMK Terpisah)
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID profil jenjang |
| `school_level` | `ENUM('SMP','SMK') UNIQUE NOT NULL` | Dikoreksi dari `SMP/SMA` menjadi `SMP` & `SMK` |
| `school_name` | `VARCHAR(150) NOT NULL` | Nama resmi per jenjang |
| `npsn` | `VARCHAR(20) NULL` | Nomor Pokok Sekolah Nasional (status verifikasi dicatat) |
| `accreditation` | `VARCHAR(50) NULL` | Status akreditasi |
| `principal_name` | `VARCHAR(150) NULL` | Nama kepala sekolah |
| `welcome_message` | `TEXT NULL` | Sambutan pimpinan |
| `history` | `TEXT NULL` | Sejarah singkat |
| `vision` | `TEXT NULL` | Visi jenjang |
| `mission` | `TEXT NULL` | Misi jenjang |
| `address` | `TEXT NULL` | Alamat kampus |
| `postal_code` | `VARCHAR(10) NULL` | Kode pos |
| `phone` | `VARCHAR(30) NULL` | Nomor telepon / WhatsApp resmi |
| `email` | `VARCHAR(150) NULL` | Email resmi sekolah |
| `verification_status` | `ENUM('verified','needs_confirmation') NOT NULL DEFAULT 'needs_confirmation'` | Penanda keamanan agar data belum terverifikasi terpantau |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

### 2.3 `majors` (Program / Kompetensi Keahlian SMK)
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID jurusan |
| `school_profile_id` | `BIGINT UNSIGNED FK -> school_profiles.id` | Merujuk ke profil `SMK` |
| `code` | `VARCHAR(20) UNIQUE NOT NULL` | Kode jurusan (mis. referensi lama `BDP`, `OTKP`) |
| `name` | `VARCHAR(150) NOT NULL` | Nama kompetensi keahlian |
| `description` | `TEXT NULL` | Ringkasan kompetensi |
| `career_prospects` | `TEXT NULL` | Peluang karier / kompetensi lulusan |
| `is_active` | `BOOLEAN NOT NULL DEFAULT TRUE` | Status aktif untuk PPDB |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

### 2.4 `teachers` (Data Guru & Tenaga Kependidikan)
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID guru |
| `user_id` | `BIGINT UNSIGNED NULL UNIQUE FK -> users.id` (`nullOnDelete`) | Tautan opsional ke akun login guru |
| `school_profile_id` | `BIGINT UNSIGNED NULL FK -> school_profiles.id` (`nullOnDelete`) | `NULL` jika mengajar lintas SMP & SMK (`UMUM`) |
| `unit_scope` | `ENUM('SMP','SMK','UMUM') NOT NULL DEFAULT 'UMUM'` | Filter unit mengajar publik |
| `name` | `VARCHAR(150) NOT NULL` | Nama lengkap dan gelar |
| `nip` | `VARCHAR(40) NULL` | NIP / NUPTK (opsional) |
| `subject` | `VARCHAR(120) NULL` | Mata pelajaran / bidang ajar |
| `position` | `VARCHAR(120) NOT NULL` | Jabatan / peran pendidik |
| `education` | `VARCHAR(150) NULL` | Pendidikan terakhir |
| `bio` | `TEXT NULL` | Biografi singkat |
| `contact_email` | `VARCHAR(150) NULL` | Email resmi / ekstensi kantor (bukan data pribadi sensitif) |
| `photo` | `VARCHAR(255) NULL` | Path foto di public storage |
| `status` | `ENUM('active','inactive') NOT NULL DEFAULT 'active'` | Status tampil publik |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

### 2.5 `facilities` (Fasilitas Kampus)
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID fasilitas |
| `school_profile_id` | `BIGINT UNSIGNED NULL FK -> school_profiles.id` (`nullOnDelete`) | `NULL` untuk fasilitas bersama SMP & SMK |
| `name` | `VARCHAR(150) NOT NULL` | Nama fasilitas |
| `category` | `VARCHAR(80) NOT NULL` | Kategori (Ibadah, Akademik, Praktik Kejuruan, Olahraga, Umum) |
| `description` | `TEXT NULL` | Deskripsi fasilitas |
| `image_path` | `VARCHAR(255) NULL` | Path foto di public storage |
| `is_published` | `BOOLEAN NOT NULL DEFAULT TRUE` | Status publikasi |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

### 2.6 `activities` & `galleries` (Kegiatan dan Dokumentasi Foto)
- **`activities`:** `id`, `school_profile_id` (nullable FK ke `school_profiles`), `title` (`VARCHAR(150)`), `slug` (`UNIQUE`), `description` (`TEXT`), `category` (`VARCHAR(100)`), `activity_date` (`DATE`), `cover_image` (`VARCHAR(255) NULL`), `is_published` (`BOOLEAN`), timestamps.
- **`galleries`:** `id`, `activity_id` (nullable FK ke `activities.id`, `nullOnDelete`), `title` (`VARCHAR(150)`), `image_path` (`VARCHAR(255) NOT NULL`), `caption` (`VARCHAR(255) NULL`), `taken_at` (`DATE NULL`), timestamps.

### 2.7 `events` (Agenda dan Event Sekolah)
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID agenda |
| `school_profile_id` | `BIGINT UNSIGNED NULL FK` | Jenjang terkait atau bersama |
| `title` | `VARCHAR(150) NOT NULL` | Nama agenda/event |
| `description` | `TEXT NULL` | Detail acara |
| `location` | `VARCHAR(150) NULL` | Lokasi kegiatan |
| `start_date` | `DATETIME NOT NULL` | Waktu mulai |
| `end_date` | `DATETIME NULL` | Waktu selesai |
| `status` | `ENUM('upcoming','ongoing','completed','cancelled') NOT NULL DEFAULT 'upcoming'` | Status agenda |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

### 2.8 `news_articles` & `announcements` (Berita dan Pengumuman)
- **`news_articles`:** `id`, `school_profile_id` (nullable FK), `user_id` (FK ke `users.id`), `title` (`VARCHAR(200)`), `slug` (`VARCHAR(220) UNIQUE`), `category` (`VARCHAR(80)` — Prestasi, Kegiatan, Akademik, Umum), `excerpt` (`TEXT NULL`), `content` (`LONGTEXT`), `thumbnail` (`VARCHAR(255) NULL`), `status` (`ENUM('draft','published') DEFAULT 'draft'`), `published_at` (`DATETIME NULL`), timestamps.
- **`announcements`:** `id`, `school_profile_id` (nullable FK), `user_id` (FK ke `users.id`), `title` (`VARCHAR(180)`), `content` (`TEXT`), `target_audience` (`ENUM('public','ppdb') DEFAULT 'public'`), `announcement_date` (`DATE`), `status` (`ENUM('draft','published') DEFAULT 'draft'`), timestamps.

### 2.9 `registrations`, `registration_documents`, & `registration_status_histories` (Inti PPDB)

**`registrations`:**
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID pendaftaran |
| `user_id` | `BIGINT UNSIGNED UNIQUE FK -> users.id` (`cascadeOnDelete`) | 1 akun calon siswa = 1 pendaftaran aktif (mencegah duplikasi akun yang sama) |
| `school_profile_id` | `BIGINT UNSIGNED FK -> school_profiles.id` | Pilihan jenjang (`SMP` atau `SMK`) |
| `major_id` | `BIGINT UNSIGNED NULL FK -> majors.id` (`nullOnDelete`) | Wajib jika memilih `SMK`, `NULL` jika `SMP` |
| `registration_number` | `VARCHAR(30) UNIQUE NULL` | Dibuat saat submit final: `PPDB-2026-0001` |
| `full_name` | `VARCHAR(150) NOT NULL` | Nama lengkap sesuai akta/ijazah |
| `nisn` | `CHAR(10) NULL` | Nomor Induk Siswa Nasional (10 digit) |
| `nik` | `CHAR(16) NULL` | NIK calon peserta didik (16 digit) |
| `birth_place` | `VARCHAR(100) NULL` | Tempat lahir |
| `birth_date` | `DATE NULL` | Tanggal lahir |
| `gender` | `ENUM('L','P') NULL` | Jenis kelamin |
| `address` | `TEXT NULL` | Alamat domisili lengkap |
| `origin_school` | `VARCHAR(150) NULL` | Nama sekolah asal |
| `parent_name` | `VARCHAR(150) NULL` | Nama orang tua / wali |
| `parent_phone` | `VARCHAR(25) NULL` | Nomor WhatsApp orang tua / wali |
| `batch` | `VARCHAR(60) NULL` | Gelombang / Tahun Ajaran |
| `status` | `ENUM('draft','Menunggu Verifikasi','Perlu Perbaikan','Sedang Diproses','Diterima','Ditolak') NOT NULL DEFAULT 'draft'` | Status pendaftaran |
| `submitted_at` | `TIMESTAMP NULL` | Waktu submit final |
| `created_at`, `updated_at` | `TIMESTAMP` | Audit waktu |

**`registration_documents`:**
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID berkas |
| `registration_id` | `BIGINT UNSIGNED FK -> registrations.id` (`cascadeOnDelete`) | Pemilik pendaftaran |
| `document_type` | `ENUM('kk','akta_kelahiran','ijazah_skl','rapor','pas_foto','sertifikat_prestasi') NOT NULL` | Jenis dokumen (unik per `registration_id` + `document_type`) |
| `file_path` | `VARCHAR(255) NOT NULL` | Path di **private disk** (`ppdb/{registration_id}/{uuid}.{ext}`) |
| `original_name` | `VARCHAR(255) NOT NULL` | Nama asli file untuk tampilan UI |
| `mime_type` | `VARCHAR(100) NOT NULL` | Tipe MIME tervalidasi server |
| `file_size` | `INT UNSIGNED NOT NULL` | Ukuran dalam byte (`<= 2097152`) |
| `verification_status` | `ENUM('pending','verified','revision_needed') NOT NULL DEFAULT 'pending'` | Status verifikasi panitia |
| `review_notes` | `TEXT NULL` | Catatan revisi dari panitia |
| `uploaded_at` | `TIMESTAMP NOT NULL` | Waktu unggah terakhir |

**`registration_status_histories`:**
| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED PK` | ID riwayat |
| `registration_id` | `BIGINT UNSIGNED FK -> registrations.id` (`cascadeOnDelete`) | Pendaftaran terkait |
| `changed_by` | `BIGINT UNSIGNED NULL FK -> users.id` (`nullOnDelete`) | Aktor pengubah (siswa saat submit / admin saat verifikasi) |
| `previous_status` | `VARCHAR(40) NULL` | Status sebelum perubahan |
| `new_status` | `VARCHAR(40) NOT NULL` | Status baru |
| `notes` | `TEXT NULL` | Catatan perubahan/verifikasi |
| `created_at` | `TIMESTAMP NOT NULL` | Waktu perubahan |
