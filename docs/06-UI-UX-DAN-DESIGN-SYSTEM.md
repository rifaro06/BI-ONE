# Rancangan UI/UX dan Design System — BI ONE

- **Sumber Desain:** `BI_ONE.figcraft` (9 halaman, 40+ frame desktop `1440px` & mobile `390px`) dan arahan visual Master Prompt.
- **Penyesuaian Wajib:** Seluruh label mockup `SMP & SMA` pada desain awal dikoreksi menjadi **`SMP & SMK`**, dan data statistik/identitas mockup tidak digunakan sebagai fakta sekolah sebelum terverifikasi.

---

## 1. Design Tokens (Warna, Tipografi, dan Layout)

### 1.1 Palet Warna (Diekstrak dari `BI_ONE.figcraft` & Master Prompt)
| Peran Token | Nama Token | Kode Hex | Penggunaan |
|---|---|---|---|
| **Dominan / Aksi Utama** | `--color-primary` | `#0284C7` | Tombol utama, tautan aktif, indikator tab, ikon utama |
| **Biru Gelap** | `--color-primary-dark` | `#075985` | Hover state tombol biru, sidebar aktif, highlight header |
| **Biru Muda Lembut** | `--color-primary-tint` | `#E0F2FE` / `#F0F9FF` | Latar badge info, highlight kartu, banner info ringan |
| **Aksen Hijau Muda** | `--color-accent` | `#10B981` / `#34D399` | CTA PPDB, status terverifikasi/diterima, aksen Islami halus |
| **Hijau Gelap & Tint** | `--color-accent-dark` / `--color-accent-tint` | `#047857` / `#D1FAE5` | Teks di atas badge hijau muda & latar status sukses |
| **Latar Utama** | `--color-surface` / `--color-bg-soft` | `#FFFFFF` / `#F8FAFC` | Latar putih bersih / putih-ivory ringan |
| **Teks Utama & Sekunder** | `--color-heading` / `--color-body` / `--color-muted` | `#0F172A` / `#475569` / `#64748B` | Judul navy gelap, isi paragraf slate, teks keterangan |
| **Garis & Pembatas** | `--color-border` | `#E2E8F0` / `#CBD5E1` | Garis kartu, input form, tabel, pemisah seksi |
| **Status Peringatan** | `--color-warning` / `--color-warning-tint` | `#D97706` / `#FEF3C7` | Status `Menunggu Verifikasi` / `Sedang Diproses` |
| **Status Error / Revisi** | `--color-danger` / `--color-danger-tint` | `#DC2626` / `#FEE2E2` | Status `Perlu Perbaikan` / `Ditolak` / validasi gagal |

### 1.2 Tipografi & Skala
- **Font Family:** `'Inter', sans-serif` (bobot `400 Regular`, `500 Medium`, `600 SemiBold`, `700 Bold`).
- **Hierarki Ukuran:**
  - Hero / Judul Utama (`H1`): `28px–36px` (`Bold`, `line-height: 1.2`)
  - Judul Seksi (`H2`): `22px–24px` (`Bold`)
  - Subjudul / Judul Kartu (`H3`): `16px–20px` (`Bold/SemiBold`)
  - Teks Isi (`Body`): `14px–15px` (`Regular/Medium`, `line-height: 1.6`)
  - Label, Badge, Caption: `11px–13px` (`Medium/SemiBold`)

---

## 2. Inventaris Layar Desain (`BI_ONE.figcraft`)

1. **Public Website (Desktop `1440px`):**
   - `01 - Homepage` (Hero + trust badge + ringkasan jenjang + program + berita + CTA PPDB)
   - `02 - Profil Sekolah` (Identitas SMP & SMK terpisah, visi & misi, sejarah, sambutan, fasilitas)
   - `03 - Program` *(dikoreksi dari Program SMP & SMA → Program SMP & SMK beserta kompetensi keahlian SMK)*
   - `04 - Berita & Pengumuman` dan `05 - Detail Berita`
   - `06 - Agenda Kegiatan`
   - `07 - Galeri`
   - `08 - Fasilitas`
   - `09 - Data Guru`
   - *Tambahan Master Prompt:* halaman/seksi **Kontak** khusus yang terhubung dari navbar/footer.
2. **PPDB & Autentikasi:**
   - `01 - Informasi PPDB`, `02 - Registrasi Akun`, `01 - Login BI ONE`
   - `03A - Formulir Data Pendaftar PPDB`, `03 - Formulir Pendaftaran PPDB (Upload)`, `03B - Review Data & Submit PPDB`, `04 - Konfirmasi Pendaftaran`
3. **Portal Calon Siswa (`1440px`):** Dashboard Ringkasan & Progres, Detail Pendaftaran, Dokumen Persyaratan, Pengumuman Siswa, Profil Akun.
4. **Dashboard Admin (`1440px`):** Overview Statistik, Daftar Pendaftaran PPDB, Detail & Verifikasi Dokumen Pendaftar, Manajemen Berita/Pengumuman/Agenda/Galeri/Fasilitas, Manajemen Sekolah & Guru.
5. **Dashboard Guru (`1440px`):** Ringkasan Profil Guru & Edit Profil Mandiri.
6. **Desain Mobile (`390px` — 12 Layar):** Mobile Homepage, Info PPDB, Formulir Pendaftaran, Login, Registrasi, Konfirmasi, Dashboard Siswa, Dokumen, Pengumuman, Profil Siswa, Admin PPDB, dan Dashboard Guru.

---

## 3. Komponen Bersama & Standar UX

1. **Navigasi Adaptif:**
   - **Desktop (`>=1024px`):** Topbar/navbar bersih (logo BI ONE + menu utama + tombol `Masuk` & `Daftar PPDB`).
   - **Mobile (`<768px`):** Header ringkas + *bottom tab bar* (`Beranda`, `Sekolah`, `PPDB`, `Berita`, `Akun`) serta drawer/sidebar ringkas untuk halaman dashboard.
2. **Komponen UI Reusable (`frontend/src/components/common/`):**
   - `Button` (primary blue, accent emerald, outline, danger, loading state)
   - `StatusBadge` (`Menunggu Verifikasi`, `Perlu Perbaikan`, `Sedang Diproses`, `Diterima`, `Ditolak`, `Terverifikasi`, `Draft/Terbit`)
   - `Stepper` (untuk progres PPDB)
   - `DataTable` / `ResponsiveCardList` (tabel di desktop, kartu bertumpuk di mobile agar tidak scroll horizontal)
   - `EmptyState`, `ErrorState`, `LoadingSkeleton`, dan `ConfirmDialog` (wajib sebelum aksi hapus atau submit final).
3. **Aksesibilitas & Kebersihan Visual:**
   - Kontras teks >= 4.5:1 pada seluruh tombol, badge, dan paragraf.
   - Setiap input memiliki `<label>` terhubung (`htmlFor`/`id`), pesan error jelas di bawah field, serta indikator *focus-visible* untuk navigasi keyboard.
   - Tidak menggunakan gradien dekoratif berlebihan, angka statistik rekaan, atau foto eksternal tanpa izin.
