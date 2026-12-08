# Paket Kontribusi 04 — Muhamad Ikrom

- **Peran:** System Analyst, Technical Writer, Validasi Konten Sekolah, & QA
- **Usulan Branch:** `feature/ikrom-documentation-qa`

## Deskripsi Tugas
Memvalidasi kesesuaian SRS, rancangan sistem, dokumentasi API/database, status verifikasi fakta sekolah (SMP dan SMK Bina Ikhwani Bogor), serta menyusun dan memverifikasi laporan QA dan panduan penggunaan.

## Modul Tanggung Jawab
- Dokumen analisis kebutuhan, SRS, arsitektur, ERD, API, dan panduan demo/deployment.
- Pelacakan data sekolah terverifikasi vs referensi lama (`docs/00-INVENTARIS-DAN-STATUS-DATA.md`).
- Dokumentasi skenario dan laporan hasil pengujian.

## File yang Menjadi Tanggung Jawab
- `docs/00-INVENTARIS-DAN-STATUS-DATA.md`
- `docs/01-SRS-DAN-KEBUTUHAN-SISTEM.md`
- `docs/02-SITEMAP-DAN-USER-FLOW.md`
- `docs/03-ARSITEKTUR-TEKNOLOGI-DAN-STRUKTUR-FOLDER.md`
- `docs/04-RANCANGAN-DATABASE-DAN-ERD.md`
- `docs/05-RANCANGAN-API.md`
- `docs/06-UI-UX-DAN-DESIGN-SYSTEM.md`
- `docs/07-KEAMANAN-VALIDASI-TESTING-DEPLOYMENT.md`
- `docs/08-ROADMAP-IMPLEMENTASI-DAN-PEMBAGIAN-KONTRIBUSI.md`
- `docs/09-PANDUAN-INSTALASI-DEMO-DEPLOYMENT.md`
- `tests/LAPORAN_PENGUJIAN_DAN_QA.md`

## Instruksi Pengerjaan / Pemeriksaan
1. Cocokkan seluruh dokumen di `docs/` dengan implementasi aktual di `backend/` dan `frontend/`.
2. Koordinasikan konfirmasi data resmi ke pihak SMP & SMK Bina Ikhwani Bogor (NPSN, daftar guru, jurusan aktif, foto resmi, syarat dokumen PPDB) lalu perbarui status verifikasinya.
3. Jalankan uji manual end-to-end sesuai `docs/09-PANDUAN-INSTALASI-DEMO-DEPLOYMENT.md` dan catat temuan/hasilnya di `tests/LAPORAN_PENGUJIAN_DAN_QA.md`.
4. Jangan menyebut alat bantu internal dalam dokumen atau pesan commit.

## Checklist Pengujian
- [ ] Tidak ada sisa referensi jenjang `SMA` di dokumentasi final.
- [ ] Seluruh endpoint di `docs/05-RANCANGAN-API.md` cocok dengan `php artisan route:list --path=api`.
- [ ] Semua skenario uji manual (Publik, Calon Siswa, Admin, Guru) dicatat dengan status aktual.

## Kriteria Penyelesaian
Dokumentasi teknis, SRS, status verifikasi data sekolah, dan laporan QA akurat serta sinkron dengan aplikasi berjalan.

## Panduan Commit & Push GitHub
```bash
git switch main
git pull origin main
git switch -c feature/ikrom-documentation-qa
git add docs tests/LAPORAN_PENGUJIAN_DAN_QA.md
git commit -m "dokumen: memverifikasi dokumentasi SRS, kontrak API, dan laporan QA"
git push -u origin feature/ikrom-documentation-qa
```
