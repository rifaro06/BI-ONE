# Panduan Kontribusi BI ONE

Dokumen ini wajib dibaca seluruh anggota sebelum mulai mengubah file project BI ONE (SMP dan SMK Bina Ikhwani Bogor).

## 1. Aturan Utama

1. **Pull sebelum mulai:** ambil perubahan terbaru dari GitHub sebelum bekerja.
2. **`main` adalah branch stabil:** jangan mengerjakan fitur atau melakukan perubahan langsung di `main`.
3. **Satu branch, satu tujuan yang jelas:** buat branch setelah pembagian tugas, dependensi, dan kepemilikan file disetujui Project Manager.
4. **Jangan menimpa pekerjaan anggota lain:** periksa `git status`, branch aktif, dan batas kepemilikan area sebelum mengedit file.
5. **Semua perubahan masuk ke `main` melalui Pull Request (PR)** dan wajib direview terlebih dahulu.
6. **Koordinasikan file bersama:** perubahan pada file lintas modul wajib dikoordinasikan dengan Project Manager (Riez) dan pemilik modul terkait sebelum dikerjakan.
7. **Jaga keamanan data:** jangan commit `.env`, password, token, private key, kredensial database, file database lokal, file build, atau data pribadi siswa.
8. **Jangan menyebut alat bantu internal** dalam pesan commit, PR, README, halaman website, dokumentasi publik, atau materi presentasi.
9. **Jika menemukan konflik atau perubahan asing:** berhenti dan koordinasikan. Jangan langsung melakukan overwrite, `reset --hard`, `clean -fd`, atau force push.

## 2. Persiapan Pertama Kali

Clone repository satu kali:

```bash
git clone https://github.com/rifaro06/BI-ONE.git
cd BI-ONE
```

Atur identitas Git menggunakan nama dan email GitHub masing-masing:

```bash
git config user.name "Nama Anggota"
git config user.email "email-github@example.com"
```

## 3. Wajib Dilakukan Setiap Akan Mulai Tugas

Pastikan pekerjaan lokal sebelumnya sudah aman:

```bash
git status
git branch --show-current
```

Jika masih ada perubahan lokal yang belum disimpan, selesaikan/commit di branch tugasnya dahulu atau koordinasikan dengan Project Manager. Jangan menghapus perubahan tanpa pemeriksaan.

Sinkronkan branch utama:

```bash
git switch main
git pull origin main
```

Buat branch khusus untuk tugas yang sudah disetujui:

```bash
git switch -c feature/nama-branch
```

Branch resmi tim dan contoh penamaan branch:
- `feature/riez-project-integration`
- `feature/syahid-frontend`
- `feature/noval-backend`
- `feature/ikrom-documentation-qa`
- `feature/irfan-auth-ppdb`
- `fitur/halaman-beranda` (branch tambahan jika disetujui PM)
- `perbaikan/validasi-upload`
- `dokumen/srs`

Jika branch tugas sudah pernah dibuat, jangan membuat ulang. Pindah ke branch tersebut dan sinkronkan:

```bash
git switch feature/nama-branch
git pull
```

## 4. Selama Mengerjakan

- Kerjakan hanya area/file yang menjadi tanggung jawab tugasmu.
- Ikuti struktur folder, standar kode, kontrak API, dan panduan pada `PANDUAN_PENGEMBANGAN.md`.
- Simpan perubahan secara berkala pada branch tugas masing-masing.
- Sebelum mengedit file bersama atau file lintas area, koordinasikan terlebih dahulu dengan Riez dan anggota terkait.
- Jangan mengarang data sekolah atau mengubah kontrak API/skema database secara sepihak.
- Uji bagian yang dikerjakan (lint, build, test, responsive, akses/validasi) sebelum dikirim.

## 5. Wajib Dilakukan Setelah Tugas Selesai

Periksa perubahan dengan teliti:

```bash
git status
git diff
```

Tambahkan hanya file yang memang menjadi bagian tugas (hindari `git add .` secara otomatis tanpa memeriksa daftar perubahan):

```bash
git add path/file-1 path/file-2
git commit -m "fitur: menambahkan halaman profil sekolah"
git push -u origin feature/nama-branch
```

### Standar Pesan Commit

Gunakan **Bahasa Indonesia**, huruf kecil pada kategori, dan penjelasan yang spesifik:
- `fitur:` — penambahan fitur baru (contoh: `fitur: menambahkan formulir pendaftaran PPDB`)
- `desain:` — perubahan tampilan/UI/layout (contoh: `desain: menyesuaikan navigasi untuk perangkat seluler`)
- `perbaikan:` — perbaikan bug (contoh: `perbaikan: memperbaiki validasi formulir pendaftaran`)
- `basis data:` — perubahan skema, migrasi, model, atau seeder (contoh: `basis data: menambahkan relasi data guru`)
- `dokumen:` — penyusunan atau pembaruan dokumentasi (contoh: `dokumen: menyusun spesifikasi kebutuhan sistem`)
- `pengujian:` — penambahan/pembaruan skenario atau kode uji (contoh: `pengujian: menambahkan skenario uji hak akses`)
- `konfigurasi:` — perubahan pengaturan proyek/lingkungan (contoh: `konfigurasi: menyesuaikan pengaturan lingkungan pengembangan`)
- `refaktor:` — perapian struktur kode tanpa mengubah perilaku (contoh: `refaktor: merapikan pemisahan layanan API`)
- `penghapusan:` — penghapusan file atau komponen yang tidak terpakai

Hindari pesan umum tanpa penjelasan seperti `update`, `fix`, `revisi`, `coba`, `final`, atau `perubahan`.

## 6. Pull Request dan Penggabungan

1. Setelah push, buat Pull Request dari branch tugas menuju `main`.
2. Setiap PR wajib memuat:
   - Tujuan dan ringkasan perubahan.
   - Daftar fitur/file yang diubah.
   - Bukti pengujian (perintah yang dijalankan dan hasilnya).
   - Screenshot tampilan untuk perubahan UI (bila relevan).
   - Catatan migrasi, perubahan API, atau konfigurasi (bila ada).
   - Risiko, keterbatasan, dan bagian yang belum selesai.
   - Konfirmasi tidak ada secret, kredensial, maupun data pribadi di dalam perubahan.
3. Project Manager (Riez) atau reviewer yang ditunjuk memeriksa PR.
4. Jika diminta revisi, perbaiki di branch yang sama, lalu commit dan push kembali.
5. Jangan melakukan merge PR sendiri tanpa persetujuan reviewer/tim.
6. Branch hanya digabung setelah disetujui, lolos pemeriksaan/test, dan bebas konflik.
7. Setelah PR digabung, seluruh anggota wajib memperbarui branch lokal masing-masing dari `main`.

## 7. Jika Branch Tertinggal dari `main`

Setelah berkoordinasi dengan reviewer/Project Manager, perbarui branch dengan:

```bash
git fetch origin
git merge origin/main
```

Selesaikan konflik satu per satu dengan memahami konteks perubahan kedua pihak. Jangan memilih "accept all" secara membabi buta. Setelah selesai, jalankan pengujian ulang, commit hasil merge bila diperlukan, lalu push branch.

## 8. Larangan

Tanpa persetujuan eksplisit Project Manager, dilarang keras:
- Melakukan push atau merge langsung ke `main`.
- Menjalankan `git push --force`.
- Menjalankan `git reset --hard` atau `git clean -fd`.
- Menghapus branch anggota lain atau mengubah riwayat commit bersama.
- Menghapus, menimpa, atau membuang hasil kerja anggota lain tanpa koordinasi.
- Menggabungkan kode yang belum diuji atau belum disetujui.
- Memasukkan `.env`, secret, kredensial, data pribadi siswa, atau referensi alat bantu internal ke repository.

## 9. Checklist Anggota

Sebelum mulai:
- [ ] Membaca `CONTRIBUTING.md` dan `PANDUAN_PENGEMBANGAN.md`.
- [ ] Memastikan pekerjaan lokal sebelumnya aman (`git status`).
- [ ] Sinkronisasi dengan `main` terbaru (`git pull origin main`).
- [ ] Bekerja di branch tugas yang sudah disetujui pembagiannya.
- [ ] Memastikan tidak ada konflik kepemilikan file dengan anggota lain.

Sebelum PR & selesai:
- [ ] Memeriksa `git status` dan `git diff` (bebas secret, file sementara, dan file di luar area tugas).
- [ ] Menjalankan lint, build, dan pengujian yang relevan beserta buktinya.
- [ ] Commit menggunakan standar Bahasa Indonesia yang spesifik.
- [ ] Push branch ke GitHub dan membuat Pull Request lengkap sesuai format.
- [ ] Menunggu review dan persetujuan sebelum merge ke `main`.

**Prinsip BI ONE: Pull sebelum mulai, branch saat bekerja, commit dan push setelah selesai, PR sebelum merge.**
