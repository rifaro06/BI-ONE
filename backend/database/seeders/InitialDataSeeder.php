<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Facility;
use App\Models\Gallery;
use App\Models\Major;
use App\Models\NewsArticle;
use App\Models\Registration;
use App\Models\RegistrationDocument;
use App\Models\RegistrationStatusHistory;
use App\Models\SchoolProfile;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class InitialDataSeeder extends Seeder
{
    public function run(): void
    {
        $defaultPassword = env('SEED_DEMO_PASSWORD', 'BioneDev!2026');

        $admin = User::updateOrCreate(
            ['email' => 'admin@binaikhwani.sch.id'],
            [
                'name' => 'Administrator BI ONE',
                'phone' => '081100000001',
                'password' => Hash::make($defaultPassword),
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        $teacherUser = User::updateOrCreate(
            ['email' => 'guru@binaikhwani.sch.id'],
            [
                'name' => 'Guru Bina Ikhwani',
                'phone' => '081100000002',
                'password' => Hash::make($defaultPassword),
                'role' => 'teacher',
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'siswa@binaikhwani.sch.id'],
            [
                'name' => 'Calon Siswa',
                'phone' => '081100000003',
                'password' => Hash::make($defaultPassword),
                'role' => 'student',
                'is_active' => true,
            ]
        );

        $smp = SchoolProfile::updateOrCreate(
            ['school_level' => 'SMP'],
            [
                'school_name' => 'SMP Bina Ikhwani Bogor',
                'npsn' => '20270943',
                'accreditation' => null,
                'principal_name' => null,
                'welcome_message' => 'Selamat datang di portal informasi resmi SMP Bina Ikhwani Bogor. Kami berkomitmen menghadirkan pendidikan menengah pertama yang memadukan pembinaan karakter Islami, pembelajaran aktif, serta lingkungan belajar yang aman dan bersahabat.',
                'history' => 'SMP Bina Ikhwani Bogor merupakan jenjang pendidikan menengah pertama di bawah naungan Yayasan Pendidikan Bina Ikhwani di Kecamatan Dramaga, Kabupaten Bogor, yang berkomitmen membentuk peserta didik yang beriman, berilmu, beradab, dan berakhlak mulia.',
                'vision' => 'Membentuk Generasi Beriman, Berilmu, Beradab, dan Berakhlak Mulia.',
                'mission' => "Menyelenggarakan pendidikan SMP dengan pembinaan karakter keislaman, pembelajaran aktif, dan lingkungan belajar yang bersahabat.\nMempersiapkan peserta didik menghadapi jenjang pendidikan lanjutan dengan dasar akademik dan akhlak yang baik.",
                'address' => 'Jl. Cibeureum Petir, Kp. Cereme RT 01/RW 03, Sinarsari, Kec. Dramaga, Kab. Bogor',
                'postal_code' => '16680',
                'phone' => '0877-3057-4913',
                'email' => 'smpbinaikhwanibogor@gmail.com',
                'verification_status' => 'needs_confirmation',
            ]
        );

        $smk = SchoolProfile::updateOrCreate(
            ['school_level' => 'SMK'],
            [
                'school_name' => 'SMKS Bina Ikhwani Dramaga',
                'npsn' => '69756305',
                'accreditation' => null,
                'principal_name' => null,
                'welcome_message' => 'Selamat datang di portal informasi resmi SMKS Bina Ikhwani Dramaga. Kami membekali peserta didik dengan kompetensi keahlian kejuruan, kesiapan kerja, kemandirian wirausaha, dan karakter Islami.',
                'history' => 'SMKS Bina Ikhwani Dramaga merupakan jenjang pendidikan menengah kejuruan di bawah naungan Yayasan Pendidikan Bina Ikhwani di Kecamatan Dramaga, Kabupaten Bogor, yang berfokus pada penguasaan keterampilan terapan dan kesiapan kerja.',
                'vision' => 'Menjadi SMK yang mencetak lulusan kompeten, siap kerja, berkarakter Islami, dan berjiwa wirausaha.',
                'mission' => "Mengembangkan pembelajaran kejuruan sesuai kebutuhan dunia kerja dan dunia industri.\nMembentuk lulusan yang terampil, jujur, dan disiplin dalam lingkungan pendidikan Islami.",
                'address' => 'Jl. Cibeureum Petir, Kp. Cereme RT 01/RW 03, Sinarsari, Kec. Dramaga, Kab. Bogor',
                'postal_code' => '16680',
                'phone' => '0857-8085-0310',
                'email' => 'smksbinaikhwanibogor@gmail.com',
                'verification_status' => 'needs_confirmation',
            ]
        );

        Major::updateOrCreate(
            ['code' => 'BDP'],
            [
                'school_profile_id' => $smk->id,
                'name' => 'Bisnis dan Pemasaran (BDP)',
                'description' => 'Fokus pada strategi pemasaran modern, pengelolaan toko daring, komunikasi bisnis, dan kewirausahaan.',
                'career_prospects' => 'Staf Pemasaran Digital, Pengelola Ritel & E-Commerce, Wirausaha Muda',
                'is_active' => true,
            ]
        );

        Major::updateOrCreate(
            ['code' => 'OTKP'],
            [
                'school_profile_id' => $smk->id,
                'name' => 'Administrasi Perkantoran (OTKP)',
                'description' => 'Mempelajari tata kelola administrasi perkantoran, kearsipan digital, korespondensi, dan layanan publik.',
                'career_prospects' => 'Staf Administrasi Perkantoran, Sekretaris Junior, Arsiparis Digital',
                'is_active' => true,
            ]
        );

        // Profil guru awal diset inactive agar halaman publik /guru tidak menampilkan data guru yang belum terverifikasi,
        // sementara akun guru tetap dapat mengakses dashboard mandiri.
        Teacher::updateOrCreate(
            ['user_id' => $teacherUser->id],
            [
                'school_profile_id' => $smp->id,
                'unit_scope' => 'UMUM',
                'name' => 'Guru Bina Ikhwani',
                'nip' => null,
                'subject' => 'Pembinaan Karakter & Keislaman',
                'position' => 'Pendidik',
                'education' => null,
                'bio' => 'Profil pendidik SMP dan SMK Bina Ikhwani Bogor.',
                'contact_email' => 'guru@binaikhwani.sch.id',
                'photo' => null,
                'status' => 'inactive',
            ]
        );

        Facility::updateOrCreate(
            ['name' => 'Ruang Belajar & Lingkungan Kampus'],
            [
                'school_profile_id' => null,
                'category' => 'Akademik',
                'description' => 'Ruang kelas terpadu yang nyaman untuk mendukung kegiatan pembelajaran siswa SMP dan SMK Bina Ikhwani Bogor.',
                'image_path' => null,
                'is_published' => true,
            ]
        );

        Facility::updateOrCreate(
            ['name' => 'Laboratorium Praktik Kejuruan SMK'],
            [
                'school_profile_id' => $smk->id,
                'category' => 'Praktik Kejuruan',
                'description' => 'Fasilitas ruang praktik untuk mendukung penguasaan kompetensi keahlian siswa SMK.',
                'image_path' => null,
                'is_published' => true,
            ]
        );

        $activity = Activity::updateOrCreate(
            ['slug' => 'pembiasaan-karakter-islami-bina-ikhwani'],
            [
                'school_profile_id' => null,
                'title' => 'Pembiasaan Karakter & Literasi Sekolah',
                'description' => 'Program pembinaan rutin untuk menumbuhkan karakter Islami, adab, kedisiplinan, dan budaya literasi siswa SMP dan SMK Bina Ikhwani Bogor.',
                'category' => 'Keislaman & Karakter',
                'activity_date' => now()->subDays(10)->toDateString(),
                'cover_image' => null,
                'is_published' => true,
            ]
        );

        Gallery::updateOrCreate(
            ['title' => 'Suasana Lingkungan Kampus Bina Ikhwani'],
            [
                'activity_id' => $activity->id,
                'image_path' => 'seed/sekolah-1.png',
                'caption' => 'Area gedung dan lingkungan belajar Kampus SMP dan SMK Bina Ikhwani Bogor di Dramaga.',
                'taken_at' => now()->subDays(10)->toDateString(),
            ]
        );

        Event::updateOrCreate(
            ['title' => 'Sosialisasi & Informasi PPDB SMP dan SMK Bina Ikhwani'],
            [
                'school_profile_id' => null,
                'description' => 'Penyampaian informasi alur pendaftaran, kelengkapan berkas, dan jadwal pelaksanaan Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027.',
                'location' => 'Kampus Bina Ikhwani, Dramaga, Bogor',
                'start_date' => now()->addDays(14)->setTime(8, 0),
                'end_date' => now()->addDays(14)->setTime(12, 0),
                'status' => 'upcoming',
            ]
        );

        NewsArticle::updateOrCreate(
            ['slug' => 'portal-informasi-ppdb-terpadu-bina-ikhwani'],
            [
                'school_profile_id' => null,
                'user_id' => $admin->id,
                'title' => 'Portal Informasi & PPDB Terpadu SMP dan SMK Bina Ikhwani',
                'category' => 'Informasi Sekolah',
                'excerpt' => 'Portal resmi terpadu untuk mengakses profil SMP dan SMK Bina Ikhwani Bogor, berita sekolah, agenda kegiatan, serta layanan PPDB daring.',
                'content' => "Yayasan Pendidikan Bina Ikhwani menghadirkan portal informasi terpadu bagi calon peserta didik, orang tua, dan seluruh warga sekolah SMP serta SMK Bina Ikhwani Bogor.\n\nMelalui platform ini, masyarakat dapat mengakses informasi profil lembaga, program kompetensi keahlian, berita kegiatan, agenda akademik, serta layanan pendaftaran Penerimaan Peserta Didik Baru (PPDB) secara daring dengan pemantauan status yang transparan.",
                'thumbnail' => 'seed/sekolah-1.png',
                'status' => 'published',
                'published_at' => now()->subDays(2),
            ]
        );

        $ppdbStudent = User::updateOrCreate(
            ['email' => 'demo.ppdb@binaikhwani.sch.id'],
            [
                'name' => 'Calon Peserta Didik',
                'phone' => '081100000004',
                'password' => Hash::make($defaultPassword),
                'role' => 'student',
                'is_active' => true,
            ]
        );

        Announcement::updateOrCreate(
            ['title' => 'Informasi Alur Pendaftaran PPDB Daring TA 2026/2027'],
            [
                'school_profile_id' => null,
                'user_id' => $admin->id,
                'content' => 'Calon peserta didik SMP dan SMK Bina Ikhwani Bogor dapat membuat akun melalui portal PPDB, melengkapi formulir pendaftaran, mengunggah berkas persyaratan, dan memantau status verifikasi melalui dashboard siswa.',
                'target_audience' => 'ppdb',
                'announcement_date' => now()->toDateString(),
                'status' => 'published',
            ]
        );

        $smkMajor = Major::where('code', 'BDP')->first();
        $registration = Registration::updateOrCreate(
            ['user_id' => $ppdbStudent->id],
            [
                'school_profile_id' => $smk->id,
                'major_id' => $smkMajor?->id,
                'registration_number' => 'PPDB-2026-0001',
                'full_name' => 'Calon Peserta Didik',
                'nisn' => '0123450001',
                'nik' => '3201010101010001',
                'birth_place' => 'Bogor',
                'birth_date' => '2010-05-10',
                'gender' => 'L',
                'address' => 'Jl. Cibeureum Petir, Sinarsari, Kec. Dramaga, Kab. Bogor',
                'origin_school' => 'SMP Bina Ikhwani Bogor',
                'parent_name' => 'Wali Calon Peserta Didik',
                'parent_phone' => '081100000004',
                'batch' => 'Gelombang I TA 2026/2027',
                'status' => 'Menunggu Verifikasi',
                'submitted_at' => now()->subDay(),
            ]
        );

        $samplePdf = "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >> endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \ntrailer << /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF\n";
        $samplePng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');

        $docs = [
            ['type' => 'kk', 'name' => 'kartu-keluarga.pdf', 'mime' => 'application/pdf', 'bytes' => $samplePdf],
            ['type' => 'akta_kelahiran', 'name' => 'akta-kelahiran.pdf', 'mime' => 'application/pdf', 'bytes' => $samplePdf],
            ['type' => 'rapor', 'name' => 'rapor-terakhir.pdf', 'mime' => 'application/pdf', 'bytes' => $samplePdf],
            ['type' => 'pas_foto', 'name' => 'pas-foto.png', 'mime' => 'image/png', 'bytes' => $samplePng],
        ];

        foreach ($docs as $d) {
            $path = "private/ppdb/{$registration->id}/{$d['name']}";
            Storage::disk('local')->put($path, $d['bytes']);
            RegistrationDocument::updateOrCreate(
                [
                    'registration_id' => $registration->id,
                    'document_type' => $d['type'],
                ],
                [
                    'file_path' => $path,
                    'original_name' => $d['name'],
                    'mime_type' => $d['mime'],
                    'file_size' => strlen($d['bytes']),
                    'verification_status' => 'pending',
                    'review_notes' => null,
                    'uploaded_at' => now()->subDay(),
                ]
            );
        }

        if ($registration->statusHistories()->count() === 0) {
            RegistrationStatusHistory::create([
                'registration_id' => $registration->id,
                'changed_by' => $ppdbStudent->id,
                'previous_status' => 'draft',
                'new_status' => 'Menunggu Verifikasi',
                'notes' => 'Berkas pendaftaran telah dikirim dan menunggu verifikasi panitia PPDB.',
            ]);
        }
    }
}
