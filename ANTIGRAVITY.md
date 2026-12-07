# Antigravity dan Anti-Slop — BI ONE

Panduan ini berlaku untuk seluruh anggota tim BI ONE yang menggunakan Google Antigravity.

## 1. Tujuan

Seluruh anggota menggunakan skill Anti-Slop dari sumber yang sama agar hasil UI, copywriting, dan kode tidak generik. Anti-Slop adalah filter kualitas, bukan template desain. Identitas visual dan keputusan produk BI ONE tetap ditentukan melalui brief dan dokumen desain project.

## 2. Instalasi Anti-Slop di Antigravity

Setiap anggota memasang plugin ini pada Antigravity miliknya sendiri. Instalasi di satu laptop tidak otomatis memasang plugin pada laptop anggota lain.

Buka terminal yang tersedia di Antigravity, lalu jalankan:

```bash
agy plugin install https://github.com/miqdadbadjuber/anti-slop
```

Setelah instalasi:
1. Ikuti instruksi/konfirmasi yang ditampilkan installer.
2. Tutup dan buka kembali sesi Antigravity agar skill dimuat.
3. Pastikan plugin/skill Anti-Slop tersedia di lingkungan Antigravity.
4. Jika perintah `agy` tidak dikenali, periksa dokumentasi instalasi Antigravity dan pastikan CLI tersedia pada PATH. Jangan mengganti perintah dengan paket bernama mirip yang bukan dari repository resmi.

## 3. Penggunaan dalam pekerjaan BI ONE

Gunakan Anti-Slop saat AI diminta:
- Membuat atau mengubah halaman dan komponen UI.
- Menulis judul, deskripsi, CTA, berita, dan teks antarmuka.
- Meninjau aksesibilitas, interaksi, dan layout mobile.
- Membersihkan komentar atau pola kode yang tidak berguna.

Sebelum membuat atau merombak UI, baca brief dan arahan desain BI ONE terlebih dahulu. Jangan meminta AI memilih desain secara acak atau mengubah identitas visual tanpa persetujuan tim.

## 4. Aturan bersama

- Semua anggota memasang plugin dari repository yang sama.
- Jangan menganggap hasil AI otomatis benar; tetap lakukan review dan pengujian.
- Jangan menghapus validasi, aksesibilitas, atau dokumentasi yang dibutuhkan hanya demi membuat kode lebih singkat.
- Jangan memasukkan data siswa, password, token, atau informasi sensitif ke prompt.
- Hasil kerja tetap wajib mengikuti `CONTRIBUTING.md` dan dikirim melalui branch masing-masing.

## 5. Bukti pemasangan tim

Setiap anggota memberi konfirmasi kepada Project Manager setelah pemasangan dan uji coba berhasil. Jika instalasi gagal, kirim teks error lengkap dan versi Antigravity yang digunakan agar dapat diperiksa bersama.

## Referensi

- Anti-Slop: https://github.com/miqdadbadjuber/anti-slop
- Repository BI ONE: https://github.com/rifaro06/BI-ONE
