# Panduan Kontribusi BI ONE

Dokumen ini wajib dibaca seluruh anggota sebelum mulai mengubah file project.

## 1. Aturan utama

1. **Pull sebelum mulai:** ambil perubahan terbaru dari GitHub.
2. **Satu orang, satu branch kerja:** jangan mengerjakan fitur langsung di `main`.
3. **Jangan menimpa pekerjaan anggota lain:** periksa status Git dan branch sebelum mengubah file.
4. **Commit dan push pekerjaan yang selesai:** jangan hanya menyimpan perubahan di laptop.
5. **Semua perubahan masuk ke `main` melalui Pull Request (PR)** dan diperiksa terlebih dahulu.
6. Ubah hanya file yang menjadi tanggung jawab tugasmu. Koordinasikan perubahan pada file bersama.
7. Jangan commit `.env`, password, token, private key, atau kredensial database.
8. Jika menemukan konflik atau perubahan asing, berhenti dan koordinasikan. Jangan asal memakai `reset --hard`, `clean -fd`, atau force push.

## 2. Persiapan pertama kali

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

## 3. Wajib dilakukan setiap akan mulai tugas

Pastikan pekerjaan lokal sebelumnya sudah aman:

```bash
git status
git branch --show-current
```

Jika masih ada perubahan lokal yang belum disimpan, commit dan push dahulu atau koordinasikan dengan Project Manager. Jangan menghapusnya.

Sinkronkan branch utama:

```bash
git switch main
git pull origin main
```

Buat branch khusus untuk tugas yang akan dikerjakan:

```bash
git switch -c feature/nama-fitur
```

Contoh:
- `feature/homepage`
- `feature/ppdb-registration`
- `feature/authentication`
- `feature/teacher-management`
- `docs/srs`

Jika branch tugas sudah pernah dibuat, jangan membuat ulang. Pindah ke branch tersebut dan koordinasikan sinkronisasinya dengan tim.

## 4. Selama mengerjakan

- Kerjakan hanya bagian yang menjadi tanggung jawab.
- Simpan pekerjaan secara berkala.
- Sebelum mengedit file yang juga sedang dikerjakan anggota lain, koordinasikan terlebih dahulu.
- Jangan mengubah atau menghapus hasil kerja anggota lain.
- Ikuti struktur folder dan standar kode yang disepakati.
- Uji bagian yang dikerjakan sebelum dikirim.

## 5. Wajib dilakukan setelah tugas selesai

Periksa perubahan:

```bash
git status
git diff
```

Tambahkan hanya file yang memang menjadi bagian tugas:

```bash
git add path/file-1 path/file-2
git commit -m "feat: add nama fitur"
git push -u origin feature/nama-fitur
```

Untuk perubahan berikutnya pada branch yang sama:

```bash
git add path/file
git commit -m "fix: perbaiki nama bagian"
git push
```

Jangan menjalankan `git add .` secara otomatis sebelum memeriksa daftar perubahan. Pastikan file rahasia, file sementara, dan pekerjaan anggota lain tidak ikut masuk.

## 6. Pull Request dan penggabungan

1. Setelah push, buat Pull Request dari branch tugas ke `main`.
2. Tulis ringkasan perubahan, fitur/file yang dibuat, dan hasil pengujian.
3. Project Manager atau reviewer memeriksa perubahan.
4. Jika diminta revisi, lakukan di branch yang sama, lalu commit dan push lagi.
5. Branch hanya boleh digabung setelah disetujui dan tidak memiliki konflik.
6. Setelah PR digabung, semua anggota wajib mengambil versi `main` terbaru sebelum tugas selanjutnya.

## 7. Jika branch tertinggal dari main

Setelah berkoordinasi dengan reviewer/Project Manager, pembaruan branch dapat dilakukan dengan:

```bash
git fetch origin
git merge origin/main
```

Selesaikan konflik satu per satu. Jangan memilih "accept all" tanpa memahami perubahan. Setelah konflik selesai, jalankan pengujian, commit bila diperlukan, lalu push branch.

## 8. Larangan

- Dilarang push langsung ke `main`.
- Dilarang force push tanpa persetujuan Project Manager.
- Dilarang menghapus atau mengganti file anggota lain tanpa koordinasi.
- Dilarang mengerjakan tugas dengan source code lama tanpa sinkronisasi.
- Dilarang menggabungkan kode yang belum diperiksa atau diuji.
- Dilarang memasukkan kredensial dan data pribadi ke repository.

## 9. Checklist anggota

Sebelum mulai:
- [ ] Membaca aturan project.
- [ ] Memastikan pekerjaan lokal sebelumnya aman.
- [ ] Pull versi terbaru dari `main`.
- [ ] Membuat atau berpindah ke branch tugas sendiri.
- [ ] Memastikan tidak ada anggota lain yang sedang mengubah file yang sama.

Sebelum selesai:
- [ ] Memeriksa `git status` dan `git diff`.
- [ ] Menguji perubahan.
- [ ] Commit dengan pesan yang jelas.
- [ ] Push branch ke GitHub.
- [ ] Membuat Pull Request.
- [ ] Menunggu review sebelum perubahan digabung ke `main`.

**Prinsip BI ONE: Pull sebelum mulai, branch saat bekerja, commit dan push setelah selesai, PR sebelum merge.**
