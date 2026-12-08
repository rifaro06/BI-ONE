# Paket Kontribusi 01 — Riez Rafa Roro

- **Peran:** Project Manager, Full Stack Lead, Integrasi, dan Final Quality Control
- **Usulan Branch:** `feature/riez-project-integration`

## Deskripsi Tugas
Mengelola struktur aplikasi monorepo, konfigurasi lingkungan proyek, routing utama, design system, komponen & layout bersama, review Pull Request anggota lain, serta kontrol kualitas integrasi akhir.

## Modul Tanggung Jawab
- Fondasi proyek & konfigurasi (`README.md`, `CONTRIBUTING.md`, `PANDUAN_PENGEMBANGAN.md`, `.gitignore`, config build/proxy).
- Design tokens & komponen bersama frontend.
- Routing terpadu & pengendalian merge PR.

## File yang Menjadi Tanggung Jawab
- `README.md`, `CONTRIBUTING.md`, `PANDUAN_PENGEMBANGAN.md`, `.gitignore`
- `backend/bootstrap/app.php`, `backend/routes/api.php`, `backend/.env.example`, `backend/phpunit.xml`
- `frontend/index.html`, `frontend/vite.config.js`, `frontend/package.json`
- `frontend/src/styles/tokens.css`, `frontend/src/index.css`
- `frontend/src/services/apiClient.js`, `frontend/src/services/api.js`, `frontend/src/hooks/useAsyncFetch.js`
- `frontend/src/components/common/UI.jsx`
- `frontend/src/components/layout/PublicLayout.jsx`, `frontend/src/components/layout/DashboardLayout.jsx`
- `frontend/src/router/AppRouter.jsx`, `frontend/src/App.jsx`

## Instruksi Pengerjaan / Pemeriksaan
1. Periksa konsistensi routing antarhalaman publik dan portal (`student`, `teacher`, `admin`).
2. Pastikan konfigurasi proxy `frontend/vite.config.js` terhubung ke backend Laravel (`http://127.0.0.1:8000`).
3. Tinjau seluruh Pull Request anggota lain sebelum digabung ke `main`.

## Checklist Pengujian
- [ ] `cd backend && php artisan test` seluruh tes lulus.
- [ ] `cd frontend && npm run lint && npm run build` tanpa error.
- [ ] Uji alur terintegrasi dari halaman publik hingga login 3 peran berjalan mulus.

## Kriteria Penyelesaian
Seluruh modul terintegrasi tanpa konflik route/token/layout, tidak ada bug kritis terbuka, dan dokumentasi publik bebas nama alat internal.

## Panduan Commit & Push GitHub
```bash
git switch main
git pull origin main
git switch -c feature/riez-project-integration
git add README.md CONTRIBUTING.md PANDUAN_PENGEMBANGAN.md frontend/src/router frontend/src/components
git commit -m "konfigurasi: merapikan fondasi arsitektur, layout bersama, dan routing BI ONE"
git push -u origin feature/riez-project-integration
```
