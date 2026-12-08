# Panduan Standar Pengembangan BI ONE

Dokumen ini menjadi acuan standar kualitas pengembangan untuk seluruh anggota tim BI ONE — Bina Ikhwani One (SMP dan SMK Bina Ikhwani Bogor).

## 1. Tujuan

Menjaga agar seluruh keluaran antarmuka, teks halaman, struktur kode, keamanan, dan dokumentasi memiliki kualitas yang konsisten, fungsional, faktual, dan sesuai kebutuhan proyek.

## 2. Prinsip Kebenaran Data dan Ruang Lingkup

1. Ruang lingkup platform adalah **SMP dan SMK Bina Ikhwani Bogor**. Jangan memasukkan jenjang di luar cakupan (seperti SMA).
2. Pisahkan data dan tampilan SMP dan SMK apabila informasinya berbeda.
3. Jangan mengarang fakta sekolah: nama pimpinan, guru, jurusan aktif, fasilitas, visi-misi, prestasi, agenda, kontak, maupun foto harus berasal dari sumber resmi yang telah diverifikasi.
4. Jangan memublikasikan data yang masih berstatus perlu konfirmasi. Gunakan penanda sementara yang jelas hanya pada tahap pengembangan internal bila disetujui.
5. Jangan mengasumsikan fitur atau hak akses yang belum tercantum dalam brief dan SRS yang disetujui.

## 3. Standar Antarmuka (UI/UX) dan Aksesibilitas

1. Seluruh tampilan halaman harus mengacu pada desain dan `DESIGN.md` yang disetujui tim.
2. Setiap komponen dan efek visual harus memiliki tujuan fungsional yang jelas, bukan sekadar dekorasi generik.
3. Jaga konsistensi warna, tipografi, jarak (spacing), hierarki informasi, dan ikon di seluruh modul.
4. Rancang tampilan agar responsif untuk desktop, tablet, dan mobile (layout mobile ditata khusus, bukan sekadar mengecilkan tampilan desktop).
5. Pastikan setiap halaman yang berinteraksi dengan data memiliki `loading state`, `empty state`, `error state`, serta umpan balik validasi/sukses yang jelas.
6. Penuhi standar aksesibilitas dasar: struktur HTML semantik, kontras warna memadai, label formulir yang jelas, navigasi keyboard (focus state terlihat), dan `alt text` pada gambar informatif.

## 4. Standar Copywriting dan Konten Publik

1. Gunakan bahasa yang spesifik, jelas, faktual, dan konsisten antara istilah SMP dan SMK.
2. Hindari kalimat promosi kosong, klaim tanpa bukti, atau angka statistik fiktif.
3. Pastikan seluruh tautan, tombol (CTA), judul, dan pesan error mudah dipahami pengguna akhir.

## 5. Standar Kode, Arsitektur, dan Keamanan

1. Ikuti struktur folder, penamaan, dan kontrak API/database yang telah disepakati sebelum implementasi.
2. Tulis kode yang mudah dibaca, terstruktur, tanpa abstraksi berlebihan, serta tangani validasi dan error dengan konsisten.
3. Jangan menghapus validasi, mekanisme keamanan, aksesibilitas, atau dokumentasi penting hanya untuk meringkas kode.
4. Terapkan otorisasi di sisi server (server-side); jangan mengandalkan penyembunyian elemen UI sebagai kontrol keamanan.
5. Validasi setiap unggahan berkas (ekstensi, tipe MIME, ukuran, dan penamaan aman) serta simpan dokumen sensitif di penyimpanan nonpublik.
6. Dilarang menyimpan `.env`, password, token, private key, kredensial database, atau data pribadi calon siswa di dalam repository maupun seed pengujian.

## 6. Alur Git, Review, dan Pengujian

1. Sinkronkan branch `main` (`git pull origin main`) dan kerjakan perubahan pada branch resmi masing-masing (`feature/riez-project-integration`, `feature/syahid-frontend`, `feature/noval-backend`, `feature/ikrom-documentation-qa`, `feature/irfan-auth-ppdb`). Jangan bekerja atau melakukan force push langsung ke `main`.
2. Gunakan pesan commit Bahasa Indonesia yang natural, singkat, jelas, dan profesional dengan awalan resmi (`fitur:`, `perbaikan:`, `tampilan:`, `dokumen:`, `pengujian:`, `database:`, `integrasi:`). Hindari pesan generik (`update`, `fix`, `done`, `final`), pesan bahasa Inggris jika padanan Bahasa Indonesia sudah jelas, commit palsu, atau pengubahan identitas penulis. Koordinasikan perubahan file lintas modul dengan Project Manager.
3. Lakukan pengujian mandiri (`php artisan test`, `npm run lint`, `npm run build`, uji fungsional, responsivitas, dan kasus batas/error) sebelum mengajukan Pull Request.
4. Setiap perubahan wajib melalui review rekan/Project Manager sebelum digabung ke `main`, dan ikuti pedoman kerja otomatis pada `AGENTS.md`.
