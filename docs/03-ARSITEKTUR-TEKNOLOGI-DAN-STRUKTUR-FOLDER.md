# Arsitektur Sistem, Rekomendasi Teknologi, dan Struktur Folder — BI ONE

- **Model Sistem:** Decoupled Monorepo (Frontend SPA + Backend REST API) dalam satu workspace terpadu.
- **Lingkungan Lokal Terverifikasi:** PHP `8.2.12`, Composer `2.8.9`, Node.js `v22.12.0`, npm `10.9.0`, MariaDB `10.4.32` (XAMPP).

---

## 1. Rekomendasi Teknologi yang Kompatibel dengan Lingkungan Lokal

| Lapisan | Teknologi Direkomendasikan | Versi Target / Kompatibilitas Lokal | Alasan Teknis |
|---|---|---|---|
| **Backend API** | **Laravel 11.x** (atau **12.x**) | Mendukung **PHP `>= 8.2`** (terpasang `8.2.12`) | Sesuai ketetapan SRS/Project Plan (Laravel REST API). *Catatan: Laravel 13.8 pada repo lama mensyaratkan PHP `>= 8.3`, sehingga Laravel 11/12 dipilih agar kompatibel langsung dengan PHP `8.2.12` tanpa upgrade PHP sistem.* |
| **Autentikasi API** | **Laravel Sanctum** | Paket resmi Laravel | Mendukung autentikasi SPA (token Bearer atau cookie session stateful) + role-based middleware secara ringan dan aman. |
| **Database** | **MySQL / MariaDB** | MariaDB `10.4.32` (XAMPP) | Sesuai SRS & Project Plan (`MySQL` minimal 11 tabel relasional) dengan dukungan penuh foreign key (`InnoDB`). |
| **Frontend** | **React 18/19 + Vite + React Router** | Node.js `v22.12.0`, npm `10.9.0` | Sesuai SRS & Project Plan (`React JS`), ringan di pengembangan, mendukung code-splitting dan build produksi statis. |
| **Styling UI** | **Tailwind CSS v4** (atau v3.4) | `@tailwindcss/vite` / PostCSS | Sesuai SRS & Project Plan, memudahkan penerapan design token warna, tipografi, dan layout responsif dari `BI_ONE.figcraft`. |
| **HTTP Client & Validasi** | `axios` (atau `fetch` wrapper) + `lucide-react` | Kompatibel React + Vite | Wrapper API terpusat untuk manajemen token, error handling terstandar, dan ikon UI ringan tanpa dependensi CDN eksternal. |
| **Pengujian** | PHPUnit/Pest (Backend) + Vitest / Playwright / Postman | Bawaan Laravel & Vite | Memungkinkan pengujian otomatis endpoint API, otorisasi role, validasi upload, serta pemeriksaan komponen & responsivitas UI. |

---

## 2. Arsitektur Sistem

```mermaid
flowchart LR
    U["Browser Pengguna<br/>(Desktop / Tablet / Mobile)"] -->|HTTPS / HTTP| FE["Frontend SPA<br/>(React + Vite + Tailwind CSS)"]
    FE -->|REST API JSON & multipart/form-data| GW["Laravel Backend API<br/>(routes/api.php)"]

    subgraph BE ["Backend Laravel"]
        GW --> MW["Middleware<br/>(CORS, Sanctum Auth, Role Check, Throttle)"]
        MW --> CTRL["Controllers & FormRequest Validation"]
        CTRL --> SRV["Service Layer<br/>(PPDB, Upload Privat, Konten, Auth)"]
        SRV --> ORM["Eloquent Models"]
    end

    ORM --> DB[("MySQL / MariaDB<br/>(13 Tabel Relasional)")]
    SRV --> PUB["Public Storage<br/>(Berita, Galeri, Fasilitas, Foto Guru)"]
    SRV --> PRIV["Private Storage<br/>(Dokumen Persyaratan PPDB)"]
```

### Prinsip Arsitektur
1. **Satu Sumber Kebenaran State:** Frontend tidak menyimpan aturan otorisasi sensitif di klien; seluruh pemeriksaan role (`student`, `teacher`, `admin`) dan kepemilikan record ditegakkan oleh Laravel Policy/Middleware di server.
2. **Pemisahan Storage Publik vs Privat:**
   - Gambar publik (sampul berita, galeri, fasilitas, foto guru) disimpan di `storage/app/public/` dan diakses via `/storage/...`.
   - Dokumen persyaratan PPDB (KK, Akta, Ijazah/Rapor, Pas Foto) disimpan di `storage/app/private/ppdb/` dan **hanya** dapat diakses lewat endpoint terautentikasi (`/api/ppdb/documents/{id}/file` untuk pemilik atau `/api/admin/ppdb/documents/{id}/file` untuk admin).
3. **Transaksi Database:** Operasi pendaftaran PPDB (insert/update registrasi + pembuatan nomor pendaftaran + status awal) dan verifikasi admin (update status + insert riwayat status) dibungkus `DB::transaction()`.

---

## 3. Struktur Folder Proyek Terpadu

Struktur disiapkan sesuai Master Prompt Bagian 10 (satu workspace utama yang kelak mudah dipilah ke paket kontribusi anggota):

```text
BI-ONE/
├── CONTRIBUTING.md
├── PANDUAN_PENGEMBANGAN.md
├── README.md                          # Dibuat pada Tahap 07 Finalisasi
├── docs/                              # Dokumentasi analisis, arsitektur, API, & QA
│   ├── keputusan/                     # Catatan keputusan teknis (ADR)
│   ├── 00-INVENTARIS-DAN-STATUS-DATA.md
│   ├── 01-SRS-DAN-KEBUTUHAN-SISTEM.md
│   ├── 02-SITEMAP-DAN-USER-FLOW.md
│   ├── 03-ARSITEKTUR-TEKNOLOGI-DAN-STRUKTUR-FOLDER.md
│   ├── 04-RANCANGAN-DATABASE-DAN-ERD.md
│   ├── 05-RANCANGAN-API.md
│   ├── 06-UI-UX-DAN-DESIGN-SYSTEM.md
│   ├── 07-KEAMANAN-VALIDASI-TESTING-DEPLOYMENT.md
│   └── 08-ROADMAP-IMPLEMENTASI-DAN-PEMBAGIAN-KONTRIBUSI.md
├── design-assets/                     # Aset terverifikasi & ekspor desain (bukan aset AI temp)
├── backend/                           # Aplikasi Laravel REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── PublicContentController.php
│   │   │   │   ├── PpdbStudentController.php
│   │   │   │   ├── TeacherProfileController.php
│   │   │   │   └── Admin/
│   │   │   │       ├── AdminDashboardController.php
│   │   │   │       ├── AdminPpdbController.php
│   │   │   │       ├── AdminSchoolController.php
│   │   │   │       ├── AdminTeacherController.php
│   │   │   │       └── AdminContentController.php
│   │   │   ├── Middleware/RoleMiddleware.php
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Models/
│   │   ├── Policies/
│   │   └── Services/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/api.php
│   ├── storage/app/
│   │   ├── public/
│   │   └── private/ppdb/
│   ├── tests/Feature/
│   └── .env.example
├── frontend/                          # Aplikasi React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/                # Button, Badge, Modal, Card, StateFeedback, FormField
│   │   │   └── layout/                # PublicLayout, DashboardLayout, Navbar, MobileTabBar, Footer
│   │   ├── context/                   # AuthContext
│   │   ├── services/                  # apiClient.js, authService.js, publicService.js, ppdbService.js, adminService.js, teacherService.js
│   │   ├── pages/
│   │   │   ├── public/                # HomePage, ProfilePage, ProgramPage, TeacherListPage, FacilityPage, NewsPage, NewsDetailPage, AgendaPage, GalleryPage, ActivityPage, ContactPage, PpdbInfoPage
│   │   │   ├── auth/                  # LoginPage, RegisterPage
│   │   │   ├── student/               # StudentDashboardPage, PpdbFormPage, PpdbDocumentsPage, StudentAnnouncementPage, StudentProfilePage
│   │   │   ├── admin/                 # AdminDashboardPage, AdminPpdbListPage, AdminPpdbDetailPage, AdminContentPage, AdminSchoolPage, AdminTeacherPage
│   │   │   └── teacher/               # TeacherDashboardPage, TeacherProfileEditPage
│   │   ├── router/AppRouter.jsx
│   │   ├── styles/tokens.css
│   │   └── main.jsx
│   └── .env.example
├── tests/                             # Skenario QA, Postman collection, laporan uji
└── contrib-packages/                  # Disusun SETELAH proyek selesai & teruji (Tahap 07)
```
