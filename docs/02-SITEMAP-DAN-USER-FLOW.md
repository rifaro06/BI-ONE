# Sitemap dan User Flow — BI ONE

- **Cakupan:** Website Publik (SMP & SMK Bina Ikhwani Bogor), Portal PPDB & Calon Siswa, Dashboard Admin, dan Dashboard Guru.
- **Acuan:** `BI_ONE.figcraft` (40+ layar desktop & mobile) dan Master Prompt BI ONE.

---

## 1. Sitemap Aplikasi

```mermaid
flowchart TD
    ROOT["BI ONE Platform"] --> PUB["Website Publik"]
    ROOT --> AUTH["Autentikasi"]
    ROOT --> SISWA["Portal Calon Siswa (PPDB)"]
    ROOT --> ADMIN["Dashboard Admin"]
    ROOT --> GURU["Dashboard Guru"]

    PUB --> P1["/ — Beranda"]
    PUB --> P2["/profil — Profil Sekolah (Tab SMP & SMK)"]
    PUB --> P3["/program — Program Pendidikan & Jurusan SMK"]
    PUB --> P4["/guru — Dewan Guru & Tendik (Filter SMP/SMK)"]
    PUB --> P5["/fasilitas — Fasilitas Kampus"]
    PUB --> P6["/kegiatan — Kegiatan Sekolah"]
    PUB --> P7["/berita — Berita & Pengumuman (/berita/:slug)"]
    PUB --> P8["/agenda — Agenda & Event"]
    PUB --> P9["/galeri — Galeri Foto"]
    PUB --> P10["/kontak — Kontak & Lokasi Resmi"]
    PUB --> P11["/ppdb — Informasi PPDB SMP & SMK"]

    AUTH --> A1["/daftar — Registrasi Akun Calon Siswa"]
    AUTH --> A2["/masuk — Login Terpadu (Siswa / Guru / Admin)"]

    SISWA --> S1["/siswa/dashboard — Ringkasan & Progres PPDB"]
    SISWA --> S2["/siswa/formulir — Formulir Pendaftaran Bertahap"]
    SISWA --> S3["/siswa/dokumen — Unggah & Revisi Berkas"]
    SISWA --> S4["/siswa/pengumuman — Pengumuman Hasil Seleksi"]
    SISWA --> S5["/siswa/profil — Profil Akun"]

    ADMIN --> AD1["/admin/dashboard — Overview Statistik & Aktivitas"]
    ADMIN --> AD2["/admin/ppdb — Daftar Pendaftar & Filter"]
    ADMIN --> AD3["/admin/ppdb/:id — Detail & Verifikasi Dokumen"]
    ADMIN --> AD4["/admin/berita — Kelola Berita & Pengumuman"]
    ADMIN --> AD5["/admin/agenda — Kelola Agenda & Kegiatan"]
    ADMIN --> AD6["/admin/galeri — Kelola Galeri & Fasilitas"]
    ADMIN --> AD7["/admin/guru — Kelola Data Guru & Akun"]
    ADMIN --> AD8["/admin/sekolah — Kelola Profil SMP/SMK & Jurusan"]
    ADMIN --> AD9["/admin/profil — Profil Akun Admin"]

    GURU --> G1["/guru/dashboard — Ringkasan Profil Guru"]
    GURU --> G2["/guru/profil — Edit Profil & Foto Guru"]
```

*(Catatan: pada tampilan mobile `< 768px`, navigasi utama publik memakai header ringkas + bottom navigation bar seperti pada desain `BI_ONE.figcraft`: `Beranda`, `Sekolah/Profil`, `PPDB`, `Berita`, `Akun`).*

---

## 2. User Flow per Aktor

### 2.1 Alur Pengunjung (Menjelajah Informasi Sekolah)
1. Pengunjung membuka `/`, melihat identitas terpadu SMP & SMK Bina Ikhwani Bogor, ringkasan program, berita terbaru, dan akses cepat ke PPDB.
2. Pengunjung memilih menu navigasi (`Profil`, `Program`, `Guru`, `Fasilitas`, `Kegiatan`, `Berita`, `Agenda`, `Galeri`, `Kontak`, atau `PPDB`).
3. Pada `/profil` dan `/program`, pengunjung dapat beralih antara informasi **SMP** dan **SMK** (termasuk kompetensi keahlian SMK).
4. Jika tertarik mendaftar, pengunjung membuka `/ppdb` (Informasi PPDB) lalu klik **Daftar PPDB** menuju `/daftar` (atau `/masuk` jika sudah memiliki akun).

### 2.2 Alur Autentikasi Terpadu
1. **Registrasi (`/daftar`):** khusus untuk **Calon Siswa**. Mengisi nama lengkap, email, nomor WhatsApp, dan password + konfirmasi password. Sistem memvalidasi keunikan email, men-hash password, menyimpan user dengan role `student`, lalu mengarahkan ke `/masuk` atau langsung masuk ke `/siswa/dashboard`.
2. **Login (`/masuk`):** digunakan oleh **Calon Siswa**, **Guru**, dan **Admin**. Sistem memeriksa email & password, mengembalikan token/sesi beserta role user, lalu mengarahkan otomatis ke:
   - `student` → `/siswa/dashboard`
   - `teacher` → `/guru/dashboard`
   - `admin` → `/admin/dashboard`
3. **Logout:** menghapus token aktif/mengakhiri sesi dan mengarahkan ke `/masuk` atau `/`.

### 2.3 Alur PPDB Calon Siswa (Bertahap & Terverifikasi)

```mermaid
flowchart LR
    R["1. Registrasi / Login"] --> F["2. Isi Formulir PPDB<br/>(Biodata, Wali, Asal Sekolah, Pilih SMP/SMK)"]
    F --> D["3. Unggah Dokumen Persyaratan"]
    D --> RV["4. Review Data & Submit"]
    RV --> ST["5. Status: Menunggu Verifikasi<br/>(Nomor PPDB Terbit)"]
    ST --> ADM{"6. Verifikasi Admin"}
    ADM -->|Perlu Revisi| FIX["Status: Perlu Perbaikan<br/>Siswa Unggah Ulang Berkas"]
    FIX --> ST
    ADM -->|Berkas Lengkap| PROC["Status: Sedang Diproses"]
    PROC --> RES["Status Akhir: Diterima / Ditolak"]
```

Detail alur pada Portal Calon Siswa:
- **Langkah Formulir (`/siswa/formulir`):** calon siswa dapat mengisi data pribadi, data orang tua/wali, sekolah asal, dan memilih jenjang (**SMP** atau **SMK** + pilihan jurusan jika SMK). Disarankan mendukung *simpan draft* sebelum submit final agar data tidak hilang jika koneksi terputus.
- **Langkah Unggah Berkas (`/siswa/dokumen`):** unggah dokumen persyaratan (PDF/JPG/PNG maks. 2 MB per file). Status setiap berkas ditampilkan (`Menunggu Review`, `Terverifikasi`, `Perlu Perbaikan` + catatan revisi dari panitia).
- **Dashboard & Riwayat (`/siswa/dashboard`):** menampilkan nomor pendaftaran (`PPDB-YYYY-XXXX`), stepper progres (Registrasi → Formulir & Berkas → Verifikasi Panitia → Hasil), status berkas, timeline riwayat perubahan status, dan tombol cetak/unduh ringkasan pendaftaran.

### 2.4 Alur Verifikasi PPDB & Kelola Konten oleh Admin

```mermaid
flowchart TD
    L["Admin Login (/admin/dashboard)"] --> M{"Pilih Modul"}
    M -->|PPDB| P1["Daftar Pendaftar (/admin/ppdb)<br/>Filter Jenjang SMP/SMK & Status"]
    P1 --> P2["Detail Pendaftar (/admin/ppdb/:id)"]
    P2 --> P3["Preview Dokumen Privat"]
    P3 --> P4["Tandai Tiap Berkas: Valid / Perlu Perbaikan + Catatan"]
    P4 --> P5["Perbarui Status Pendaftaran<br/>(Simpan ke registration_status_histories)"]
    M -->|Konten & Guru| K1["Pilih Berita / Pengumuman / Kegiatan / Agenda / Galeri / Fasilitas / Guru / Profil"]
    K1 --> K2["Tambah / Edit / Hapus (dengan konfirmasi hapus)"]
```

### 2.5 Alur Guru
1. Guru login di `/masuk` menggunakan akun yang disiapkan oleh sekolah/admin (`role: teacher`).
2. Di `/guru/dashboard`, guru melihat ringkasan profil publiknya (nama & gelar, jabatan/mata pelajaran, unit mengajar SMP/SMK, pendidikan terakhir, biografi singkat, foto).
3. Di `/guru/profil`, guru memperbarui data diri & foto profil (validasi ukuran/format gambar), lalu menyimpan perubahan. Sistem membatasi akses di server agar guru hanya bisa mengubah record miliknya sendiri (`user_id == auth.id`).
