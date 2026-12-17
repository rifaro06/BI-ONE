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

        // Bersihkan entri lama yang masih memakai istilah non-sekolah atau path aset lama (ilustrasi / seed/).
        Facility::where('name', 'Ruang Belajar & Lingkungan Kampus')->delete();
        Facility::where('name', 'Laboratorium Praktik Kejuruan SMK')->whereNull('image_path')->delete();
        Facility::where('image_path', 'like', '%ilustrasi-%')->orWhere('image_path', 'like', 'seed/%')->delete();
        Gallery::where('title', 'Suasana Lingkungan Kampus Bina Ikhwani')->delete();
        Gallery::where('image_path', 'like', '%ilustrasi-%')->orWhere('image_path', 'like', 'seed/%')->delete();
        Activity::where('cover_image', 'like', '%ilustrasi-%')->orWhere('cover_image', 'like', 'seed/%')->delete();
        NewsArticle::where('thumbnail', 'like', 'seed/%')->delete();

        $facilitiesData = [
            [
                'name' => 'Ruang Kelas & Lingkungan Sekolah',
                'school_profile_id' => null,
                'category' => 'Pembelajaran',
                'description' => 'Lingkungan gedung bertingkat dan lapangan utama yang mendukung kegiatan belajar bersama siswa SMP dan SMK Bina Ikhwani Bogor.',
                'image_path' => 'foto/sekolah-lapangan.jpg',
            ],
            [
                'name' => 'Laboratorium Komputer & Praktik SMK',
                'school_profile_id' => $smk->id,
                'category' => 'Praktik Kejuruan',
                'description' => 'Fasilitas komputer dan ruang praktik kerja untuk mendukung penguasaan keterampilan siswa SMKS Bina Ikhwani Dramaga.',
                'image_path' => 'foto/lab-komputer-smk.jpg',
            ],
            [
                'name' => 'Perpustakaan & Pojok Literasi',
                'school_profile_id' => null,
                'category' => 'Literasi & Karakter',
                'description' => 'Area literasi dan kegiatan Islamic Book Fair yang mendukung budaya membaca serta pembinaan karakter keislaman di lingkungan sekolah.',
                'image_path' => 'foto/bazar-literasi.jpg',
            ],
            [
                'name' => 'Ruang Layanan Informasi & PPDB',
                'school_profile_id' => null,
                'category' => 'Layanan Sekolah',
                'description' => 'Layanan informasi terpadu bagi orang tua dan calon peserta didik terkait program sekolah, ekstrakurikuler, serta pendaftaran PPDB.',
                'image_path' => 'foto/layanan-ppdb-card.jpg',
            ],
            [
                'name' => 'Aula & Area Pembinaan Bersama',
                'school_profile_id' => null,
                'category' => 'Kegiatan Bersama',
                'description' => 'Area pertemuan untuk kegiatan yudisium, tasyakur kelulusan, pembinaan peserta didik, serta agenda resmi sekolah bersama dewan guru.',
                'image_path' => 'foto/yudisium-kelulusan.jpg',
            ],
            [
                'name' => 'Ruang Praktik Bisnis & Perkantoran SMK',
                'school_profile_id' => $smk->id,
                'category' => 'Praktik Kejuruan',
                'description' => 'Sarana praktik komputer, administrasi perkantoran (OTKP), serta pemasaran terapan (BDP) bagi peserta didik jenjang SMK.',
                'image_path' => 'foto/ruang-praktik-smk.jpg',
            ],
        ];

        foreach ($facilitiesData as $item) {
            Facility::updateOrCreate(
                ['name' => $item['name']],
                [
                    'school_profile_id' => $item['school_profile_id'],
                    'category' => $item['category'],
                    'description' => $item['description'],
                    'image_path' => $item['image_path'],
                    'is_published' => true,
                ]
            );
        }

        $actKeislaman = Activity::updateOrCreate(
            ['slug' => 'pembiasaan-karakter-islami-bina-ikhwani'],
            [
                'school_profile_id' => null,
                'title' => 'Pembiasaan Karakter & Literasi Sekolah',
                'description' => 'Program pembinaan rutin dan bazar literasi untuk menumbuhkan karakter Islami, adab, kedisiplinan, dan budaya membaca siswa SMP dan SMK Bina Ikhwani Bogor.',
                'category' => 'Keislaman & Karakter',
                'activity_date' => now()->subDays(10)->toDateString(),
                'cover_image' => 'foto/bazar-literasi.jpg',
                'is_published' => true,
            ]
        );

        $actMaulid = Activity::updateOrCreate(
            ['slug' => 'peringatan-maulid-dan-ramadhan-fest-bina-ikhwani'],
            [
                'school_profile_id' => null,
                'title' => 'Peringatan Maulid Nabi & Semarak Ramadhan Fest',
                'description' => 'Kegiatan keagamaan sekolah meliputi peringatan Maulid Nabi Muhammad SAW dan Ramadhan Fest bersama seluruh warga SMP & SMK Bina Ikhwani.',
                'category' => 'Keislaman & Karakter',
                'activity_date' => now()->subDays(14)->toDateString(),
                'cover_image' => 'foto/peringatan-maulid-nabi.jpg',
                'is_published' => true,
            ]
        );

        $actKejuruan = Activity::updateOrCreate(
            ['slug' => 'praktik-keahlian-bdp-dan-otkp-smk'],
            [
                'school_profile_id' => $smk->id,
                'title' => 'Praktik Kompetensi Keahlian BDP & OTKP',
                'description' => 'Kegiatan praktik keterampilan komputer perkantoran, pengelolaan arsip digital, serta pemasaran ritel bagi siswa SMKS Bina Ikhwani Dramaga.',
                'category' => 'Kejuruan SMK',
                'activity_date' => now()->subDays(6)->toDateString(),
                'cover_image' => 'foto/lab-komputer-smk.jpg',
                'is_published' => true,
            ]
        );

        $actPkl = Activity::updateOrCreate(
            ['slug' => 'praktik-kerja-lapangan-pkl-smk-bina-ikhwani'],
            [
                'school_profile_id' => $smk->id,
                'title' => 'Praktik Kerja Lapangan (PKL) Siswa SMK',
                'description' => 'Pelepasan dan pendampingan peserta didik SMKS Bina Ikhwani Dramaga di mitra instansi pelayanan masyarakat seperti Puskesmas Dramaga dan Desa Neglasari.',
                'category' => 'Kejuruan SMK',
                'activity_date' => now()->subDays(12)->toDateString(),
                'cover_image' => 'foto/pelepasan-pkl-dramaga.jpg',
                'is_published' => true,
            ]
        );

        $actPpdb = Activity::updateOrCreate(
            ['slug' => 'layanan-pendampingan-ppdb-bina-ikhwani'],
            [
                'school_profile_id' => null,
                'title' => 'Layanan Pendampingan PPDB Terpadu',
                'description' => 'Sesi informasi bagi calon peserta didik dan orang tua untuk mengenal jenjang SMP serta kompetensi keahlian SMK Bina Ikhwani.',
                'category' => 'Informasi PPDB',
                'activity_date' => now()->subDays(3)->toDateString(),
                'cover_image' => 'foto/layanan-ppdb-card.jpg',
                'is_published' => true,
            ]
        );

        $actOlahraga = Activity::updateOrCreate(
            ['slug' => 'ekstrakurikuler-olahraga-dan-outbound-siswa'],
            [
                'school_profile_id' => null,
                'title' => 'Ekstrakurikuler Olahraga, Futsal & Outbound',
                'description' => 'Pengembangan kebersamaan, sportivitas, kerja sama tim, dan kebugaran jasmani siswa melalui kegiatan outbound, futsal, dan turnamen B-ONE Cup.',
                'category' => 'Ekstrakurikuler',
                'activity_date' => now()->subDays(2)->toDateString(),
                'cover_image' => 'foto/b-one-cup-tim.jpg',
                'is_published' => true,
            ]
        );

        $actPramuka = Activity::updateOrCreate(
            ['slug' => 'kegiatan-kepramukaan-lt-dan-kanira'],
            [
                'school_profile_id' => null,
                'title' => 'Kegiatan Kepramukaan (LT & Kanira)',
                'description' => 'Pembinaan kemandirian, kedisiplinan, dan keikutsertaan regu Pramuka SMP & SMK Bina Ikhwani pada Lomba Tingkat (LT) dan Kanira.',
                'category' => 'Ekstrakurikuler',
                'activity_date' => now()->subDays(16)->toDateString(),
                'cover_image' => 'foto/pramuka-lt-kanira.jpg',
                'is_published' => true,
            ]
        );

        $actAkademik = Activity::updateOrCreate(
            ['slug' => 'asesmen-anbk-pembelajaran-dan-pembagian-rapor'],
            [
                'school_profile_id' => null,
                'title' => 'ANBK, Pembelajaran Kolaboratif & Pembagian Rapor',
                'description' => 'Pelaksanaan Asesmen Nasional Berbasis Komputer (ANBK), pendampingan belajar bersama mahasiswa, serta penyerahan rapor hasil belajar siswa.',
                'category' => 'Akademik',
                'activity_date' => now()->subDays(8)->toDateString(),
                'cover_image' => 'foto/pelaksanaan-anbk.jpg',
                'is_published' => true,
            ]
        );

        $actKesiswaan = Activity::updateOrCreate(
            ['slug' => 'mpls-kesehatan-dan-peringatan-nasional-sekolah'],
            [
                'school_profile_id' => null,
                'title' => 'MPLS, Pemeriksaan Kesehatan & Peringatan Hari Besar',
                'description' => 'Rangkaian kegiatan kesiswaan meliputi Masa Pengenalan Lingkungan Sekolah (MPLS), skrining kesehatan siswa, lomba kemerdekaan 17 Agustus, rapat wali murid, dan Hari Guru.',
                'category' => 'Kesiswaan & Sekolah',
                'activity_date' => now()->subDays(5)->toDateString(),
                'cover_image' => 'foto/peringatan-hari-guru.jpg',
                'is_published' => true,
            ]
        );

        $galleriesData = [
            [
                'title' => 'Suasana Lingkungan Sekolah Bina Ikhwani',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/sekolah-1.png',
                'caption' => 'Area gedung dan lingkungan belajar Sekolah SMP dan SMK Bina Ikhwani Bogor di Dramaga.',
                'daysAgo' => 24,
            ],
            [
                'title' => 'Apel & Kebersamaan Siswa di Lapangan Sekolah',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/sekolah-lapangan.jpg',
                'caption' => 'Kebersamaan seluruh siswa dan dewan guru SMP serta SMK Bina Ikhwani di halaman utama sekolah.',
                'daysAgo' => 23,
            ],
            [
                'title' => 'Praktik Laboratorium Komputer SMK',
                'activity_id' => $actKejuruan->id,
                'image_path' => 'foto/lab-komputer-smk.jpg',
                'caption' => 'Kegiatan praktik pembelajaran komputer dan keterampilan kejuruan siswa SMKS Bina Ikhwani Dramaga.',
                'daysAgo' => 22,
            ],
            [
                'title' => 'Ruang Praktik Komputer & Administrasi SMK',
                'activity_id' => $actKejuruan->id,
                'image_path' => 'foto/ruang-praktik-smk.jpg',
                'caption' => 'Suasana pembelajaran terapan di ruang laboratorium komputer kedua SMKS Bina Ikhwani Dramaga.',
                'daysAgo' => 21,
            ],
            [
                'title' => 'Pelepasan Peserta PKL SMK di Puskesmas Dramaga',
                'activity_id' => $actPkl->id,
                'image_path' => 'foto/pelepasan-pkl-dramaga.jpg',
                'caption' => 'Siswa SMKS Bina Ikhwani Dramaga bersama pembimbing pada pelepasan Praktik Kerja Lapangan (PKL) di Puskesmas Dramaga.',
                'daysAgo' => 20,
            ],
            [
                'title' => 'Pendampingan PKL SMK di Desa Neglasari',
                'activity_id' => $actPkl->id,
                'image_path' => 'foto/penerjunan-pkl-neglasari.jpg',
                'caption' => 'Serah terima peserta Praktik Kerja Lapangan (PKL) SMKS Bina Ikhwani di Kantor Pelayanan Terpadu Desa Neglasari, Bogor.',
                'daysAgo' => 19,
            ],
            [
                'title' => 'Islamic Book Fair & Pojok Literasi Sekolah',
                'activity_id' => $actKeislaman->id,
                'image_path' => 'foto/bazar-literasi.jpg',
                'caption' => 'Kegiatan bazar buku Islami dan penguatan budaya membaca di lingkungan Sekolah Bina Ikhwani.',
                'daysAgo' => 18,
            ],
            [
                'title' => 'Peringatan Maulid Nabi Muhammad SAW',
                'activity_id' => $actMaulid->id,
                'image_path' => 'foto/peringatan-maulid-nabi.jpg',
                'caption' => 'Kegiatan peringatan Maulid Nabi Muhammad SAW yang diikuti seluruh peserta didik SMP & SMK di halaman sekolah.',
                'daysAgo' => 17,
            ],
            [
                'title' => 'Semarak Ramadhan Fest Sekolah Bina Ikhwani',
                'activity_id' => $actMaulid->id,
                'image_path' => 'foto/ramadhan-fest-sekolah.jpg',
                'caption' => 'Guru pendamping dan peserta didik pada kegiatan Ramadhan Fest di lingkungan Sekolah Bina Ikhwani.',
                'daysAgo' => 16,
            ],
            [
                'title' => 'Pelaksanaan Asesmen Nasional Berbasis Komputer (ANBK)',
                'activity_id' => $actAkademik->id,
                'image_path' => 'foto/pelaksanaan-anbk.jpg',
                'caption' => 'Peserta didik mengikuti pelaksanaan Asesmen Nasional Berbasis Komputer (ANBK) di laboratorium komputer sekolah.',
                'daysAgo' => 15,
            ],
            [
                'title' => 'Pembagian Rapor & Apresiasi Prestasi Siswa',
                'activity_id' => $actAkademik->id,
                'image_path' => 'foto/pembagian-rapor-siswa.jpg',
                'caption' => 'Penyerahan rapor hasil belajar beserta piala penghargaan prestasi kepada wali peserta didik di ruang kelas.',
                'daysAgo' => 14,
            ],
            [
                'title' => 'Pembelajaran Interaktif Bersama Mahasiswa Pendamping',
                'activity_id' => $actAkademik->id,
                'image_path' => 'foto/pembelajaran-kolaboratif.jpg',
                'caption' => 'Sesi pembelajaran dan edukasi interaktif bersama mahasiswa pendamping di ruang kelas Bina Ikhwani.',
                'daysAgo' => 13,
            ],
            [
                'title' => 'Kebersamaan Siswa dan Mahasiswa Pendamping',
                'activity_id' => $actAkademik->id,
                'image_path' => 'foto/foto-bersama-lapangan.jpg',
                'caption' => 'Foto bersama peserta didik dengan mahasiswa pendamping program pengajaran di lapangan utama sekolah.',
                'daysAgo' => 12,
            ],
            [
                'title' => 'Ekstrakurikuler Futsal & Mini Soccer Siswa',
                'activity_id' => $actOlahraga->id,
                'image_path' => 'foto/ekskul-futsal.jpg',
                'caption' => 'Kegiatan latihan dan pertandingan olahraga mini soccer siswa SMP & SMK Bina Ikhwani.',
                'daysAgo' => 11,
            ],
            [
                'title' => 'Tim Peserta Turnamen Bina Ikhwani Cup',
                'activity_id' => $actOlahraga->id,
                'image_path' => 'foto/b-one-cup-tim.jpg',
                'caption' => 'Foto bersama tim peserta turnamen olahraga Bina Ikhwani Cup untuk mempererat sportivitas antarsiswa.',
                'daysAgo' => 10,
            ],
            [
                'title' => 'Kegiatan Outbound & Pembinaan Karakter Siswa',
                'activity_id' => $actOlahraga->id,
                'image_path' => 'foto/kegiatan-outbound.jpg',
                'caption' => 'Aktivitas outbound lapangan untuk melatih kekompakan, keberanian, dan kedisiplinan peserta didik.',
                'daysAgo' => 9,
            ],
            [
                'title' => 'Pasukan Pramuka dalam Kegiatan LT & Kanira',
                'activity_id' => $actPramuka->id,
                'image_path' => 'foto/pramuka-lt-kanira.jpg',
                'caption' => 'Barisan regu Pramuka SMP & SMK Bina Ikhwani saat mengikuti kegiatan Lomba Tingkat (LT) dan Kanira.',
                'daysAgo' => 8,
            ],
            [
                'title' => 'Apresiasi Prestasi Kepramukaan LT & Kanira',
                'activity_id' => $actPramuka->id,
                'image_path' => 'foto/prestasi-pramuka-kanira.jpg',
                'caption' => 'Penyerahan piala penghargaan kegiatan kepramukaan pada ajang Lomba Tingkat dan Kanira.',
                'daysAgo' => 7,
            ],
            [
                'title' => 'Masa Pengenalan Lingkungan Sekolah (MPLS)',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/kegiatan-mpls-siswa.jpg',
                'caption' => 'Peserta didik baru mengikuti kegiatan Masa Pengenalan Lingkungan Sekolah (MPLS) di aula pertemuan.',
                'daysAgo' => 6,
            ],
            [
                'title' => 'Perlombaan HUT Kemerdekaan RI 17 Agustus',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/lomba-17-agustus.jpg',
                'caption' => 'Semarak perlombaan siswa dalam rangka memperingati Hari Kemerdekaan RI di lapangan sekolah.',
                'daysAgo' => 5,
            ],
            [
                'title' => 'Pemeriksaan Kesehatan Berkala Peserta Didik',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/pemeriksaan-kesehatan-siswa.jpg',
                'caption' => 'Kegiatan pemeriksaan kesehatan peserta didik di lingkungan sekolah bersama tenaga medis.',
                'daysAgo' => 4,
            ],
            [
                'title' => 'Rapat & Silaturahmi Orang Tua / Wali Murid',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/rapat-orang-tua-wali.jpg',
                'caption' => 'Pertemuan dan koordinasi antara pihak sekolah bersama orang tua/wali peserta didik.',
                'daysAgo' => 3,
            ],
            [
                'title' => 'Peringatan Hari Guru Nasional Bina Ikhwani',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/peringatan-hari-guru.jpg',
                'caption' => 'Momen apresiasi kepada dewan guru SMP dan SMK Bina Ikhwani Bogor pada peringatan Hari Guru.',
                'daysAgo' => 2,
            ],
            [
                'title' => 'Yudisium & Tasyakur Kelulusan Dewan Guru',
                'activity_id' => $actKesiswaan->id,
                'image_path' => 'foto/yudisium-kelulusan.jpg',
                'caption' => 'Kebersamaan jajaran pimpinan dan dewan guru pada acara Yudisium & Tasyakur Kelulusan Bina Ikhwani.',
                'daysAgo' => 1,
            ],
            [
                'title' => 'Kebersamaan Pimpinan & Warga Sekolah',
                'activity_id' => $actPpdb->id,
                'image_path' => 'foto/sambutan.png',
                'caption' => 'Dokumentasi kegiatan pembinaan dan kebersamaan pimpinan bersama warga sekolah Bina Ikhwani.',
                'daysAgo' => 0,
            ],
        ];

        foreach ($galleriesData as $g) {
            Gallery::updateOrCreate(
                ['title' => $g['title']],
                [
                    'activity_id' => $g['activity_id'],
                    'image_path' => $g['image_path'],
                    'caption' => $g['caption'],
                    'taken_at' => now()->subDays($g['daysAgo'])->toDateString(),
                ]
            );
        }

        $eventsData = [
            [
                'title' => 'Sosialisasi & Informasi PPDB SMP dan SMK Bina Ikhwani',
                'school_profile_id' => null,
                'description' => 'Penyampaian informasi alur pendaftaran, kelengkapan berkas, dan jadwal pelaksanaan Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027.',
                'location' => 'Sekolah Bina Ikhwani, Dramaga, Bogor',
                'daysAhead' => 14,
                'status' => 'upcoming',
            ],
            [
                'title' => 'Layanan Pendampingan Pengisian Formulir & Berkas PPDB',
                'school_profile_id' => null,
                'description' => 'Layanan konsultasi bagi orang tua dan calon siswa yang membutuhkan panduan pengisian biodata dan unggah berkas PPDB.',
                'location' => 'Ruang Layanan PPDB Bina Ikhwani, Dramaga',
                'daysAhead' => 18,
                'status' => 'upcoming',
            ],
            [
                'title' => 'Pembinaan Literasi Pagi & Karakter Islami Terpadu',
                'school_profile_id' => $smp->id,
                'description' => 'Kegiatan pembiasaan membaca bersama dan penguatan adab Islami peserta didik di lingkungan sekolah.',
                'location' => 'Perpustakaan & Area Belajar SMP Bina Ikhwani',
                'daysAhead' => 7,
                'status' => 'upcoming',
            ],
            [
                'title' => 'Pengenalan Kompetensi Keahlian BDP & OTKP Jenjang SMK',
                'school_profile_id' => $smk->id,
                'description' => 'Pengenalan program keahlian Bisnis dan Pemasaran serta Administrasi Perkantoran bagi calon peserta didik SMK.',
                'location' => 'Lab Praktik SMKS Bina Ikhwani Dramaga',
                'daysAhead' => 21,
                'status' => 'upcoming',
            ],
        ];

        foreach ($eventsData as $ev) {
            Event::updateOrCreate(
                ['title' => $ev['title']],
                [
                    'school_profile_id' => $ev['school_profile_id'],
                    'description' => $ev['description'],
                    'location' => $ev['location'],
                    'start_date' => now()->addDays($ev['daysAhead'])->setTime(8, 0),
                    'end_date' => now()->addDays($ev['daysAhead'])->setTime(12, 0),
                    'status' => $ev['status'],
                ]
            );
        }

        $newsData = [
            [
                'slug' => 'portal-informasi-ppdb-terpadu-bina-ikhwani',
                'school_profile_id' => null,
                'title' => 'Portal Informasi & PPDB Terpadu SMP dan SMK Bina Ikhwani',
                'category' => 'Informasi Sekolah',
                'excerpt' => 'Portal resmi terpadu untuk mengakses profil SMP dan SMK Bina Ikhwani Bogor, berita sekolah, agenda kegiatan, serta layanan PPDB daring.',
                'content' => "Yayasan Pendidikan Bina Ikhwani menghadirkan portal informasi terpadu bagi calon peserta didik, orang tua, dan seluruh warga sekolah SMP serta SMK Bina Ikhwani Bogor.\n\nMelalui platform ini, masyarakat dapat mengakses informasi profil lembaga, program kompetensi keahlian, berita kegiatan, agenda sekolah, serta layanan pendaftaran Penerimaan Peserta Didik Baru (PPDB) secara daring dengan pemantauan status yang transparan.",
                'thumbnail' => 'foto/sekolah-lapangan.jpg',
                'daysAgo' => 1,
            ],
            [
                'slug' => 'panduan-pendaftaran-ppdb-daring-ta-2026-2027',
                'school_profile_id' => null,
                'title' => 'Panduan Pendaftaran PPDB Daring SMP & SMK Tahun Ajaran 2026/2027',
                'category' => 'PPDB',
                'excerpt' => 'Calon peserta didik dapat melakukan registrasi akun, mengisi biodata, mengunggah 4 berkas wajib, dan mengonfirmasi pendaftaran via WhatsApp panitia.',
                'content' => "Layanan Penerimaan Peserta Didik Baru (PPDB) SMP Bina Ikhwani Bogor dan SMKS Bina Ikhwani Dramaga kini terintegrasi dalam satu portal daring.\n\nCalon siswa cukup membuat akun, memilih jenjang pendidikan (SMP atau SMK beserta kompetensi keahlian), menyimpan draf biodata, lalu mengunggah Kartu Keluarga, Akta Kelahiran, Rapor terakhir, dan Pas Foto sebelum mengirim pendaftaran final.",
                'thumbnail' => 'foto/layanan-ppdb-card.jpg',
                'daysAgo' => 2,
            ],
            [
                'slug' => 'penguatan-praktik-kejuruan-bdp-otkp-smks-bina-ikhwani',
                'school_profile_id' => $smk->id,
                'title' => 'Penguatan Praktik Kejuruan BDP & OTKP di SMKS Bina Ikhwani',
                'category' => 'Program SMK',
                'excerpt' => 'Pembelajaran kejuruan di SMKS Bina Ikhwani Dramaga berfokus pada penguasaan keterampilan perkantoran digital, ritel, dan kesiapan kerja.',
                'content' => "SMKS Bina Ikhwani Dramaga membekali peserta didik pada kompetensi keahlian Bisnis dan Pemasaran (BDP) serta Administrasi Perkantoran (OTKP) dengan latihan praktik terapan.\n\nKombinasi pembinaan karakter Islami dan keterampilan administrasi maupun pemasaran modern diharapkan menyiapkan lulusan agar siap bekerja maupun berwirausaha secara mandiri.",
                'thumbnail' => 'foto/lab-komputer-smk.jpg',
                'daysAgo' => 4,
            ],
            [
                'slug' => 'pembiasaan-karakter-islami-dan-literasi-peserta-didik',
                'school_profile_id' => $smp->id,
                'title' => 'Program Pembiasaan Karakter Islami & Budaya Literasi Sekolah',
                'category' => 'Kesiswaan',
                'excerpt' => 'Pembinaan adab, kedisiplinan, dan kebiasaan membaca terus diperkuat sebagai pondasi lingkungan belajar yang aman dan bersahabat.',
                'content' => "SMP dan SMK Bina Ikhwani Bogor menempatkan pembinaan akhlak dan adab keislaman sebagai bagian penting dalam aktivitas belajar harian peserta didik.\n\nBersama penguatan budaya literasi dan kegiatan bazar buku di sekolah, peserta didik didorong membangun kebiasaan membaca, sikap saling menghormati, dan tanggung jawab sejak dini.",
                'thumbnail' => 'foto/bazar-literasi.jpg',
                'daysAgo' => 6,
            ],
            [
                'slug' => 'layanan-konsultasi-lokasi-dan-kontak-resmi-bina-ikhwani',
                'school_profile_id' => null,
                'title' => 'Kemudahan Akses Kontak Resmi dan Peta Lokasi Sekolah di Dramaga',
                'category' => 'Informasi Sekolah',
                'excerpt' => 'Orang tua dan calon siswa dapat memeriksa alamat resmi, nomor WhatsApp unit SMP maupun SMK, serta petunjuk arah Google Maps langsung dari portal.',
                'content' => "Untuk memudahkan komunikasi antara masyarakat dengan pihak sekolah, BI ONE menyediakan halaman Kontak Resmi yang memuat informasi alamat di Jl. Cibeureum Petir, Sinarsari, Kec. Dramaga, Kabupaten Bogor serta kontak telepon dan email masing-masing unit SMP dan SMK.\n\nHalaman tersebut juga terhubung langsung dengan peta lokasi dan petunjuk arah Google Maps.",
                'thumbnail' => 'foto/yudisium-kelulusan.jpg',
                'daysAgo' => 8,
            ],
            [
                'slug' => 'perlindungan-berkas-privat-dan-pemantauan-status-ppdb',
                'school_profile_id' => null,
                'title' => 'Perlindungan Berkas Persyaratan Privat dan Transparansi Status PPDB',
                'category' => 'PPDB',
                'excerpt' => 'Setiap dokumen calon siswa disimpan pada penyimpanan privat yang hanya dapat diakses pemilik akun dan panitia PPDB resmi sekolah.',
                'content' => "Portal BI ONE menjaga kerahasiaan data dan dokumen persyaratan pendaftaran seperti Kartu Keluarga, Akta Kelahiran, dan Rapor melalui penyimpanan privat berbasis otorisasi peran.\n\nCalon siswa juga dapat memantau riwayat perubahan status seleksi secara langsung serta melihat catatan perbaikan berkas apabila diperlukan revisi.",
                'thumbnail' => 'foto/ekskul-futsal.jpg',
                'daysAgo' => 11,
            ],
        ];

        foreach ($newsData as $article) {
            NewsArticle::updateOrCreate(
                ['slug' => $article['slug']],
                [
                    'school_profile_id' => $article['school_profile_id'],
                    'user_id' => $admin->id,
                    'title' => $article['title'],
                    'category' => $article['category'],
                    'excerpt' => $article['excerpt'],
                    'content' => $article['content'],
                    'thumbnail' => $article['thumbnail'],
                    'status' => 'published',
                    'published_at' => now()->subDays($article['daysAgo']),
                ]
            );
        }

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

        $announcementsData = [
            [
                'title' => 'Informasi Alur Pendaftaran PPDB Daring TA 2026/2027',
                'content' => 'Calon peserta didik SMP dan SMK Bina Ikhwani Bogor dapat membuat akun melalui portal PPDB, melengkapi formulir pendaftaran, mengunggah berkas persyaratan, dan memantau status verifikasi melalui dashboard siswa.',
                'target_audience' => 'ppdb',
                'daysAgo' => 0,
            ],
            [
                'title' => 'Ketentuan Dokumen Wajib PPDB & Format Unggahan (Maks. 2 MB)',
                'content' => 'Pastikan 4 berkas wajib (Kartu Keluarga, Akta Kelahiran, Rapor terakhir, dan Pas Foto 3x4) diunggah dalam format PDF, JPG, atau PNG dengan ukuran maksimal 2 MB per berkas agar terbaca jelas oleh panitia verifikasi.',
                'target_audience' => 'ppdb',
                'daysAgo' => 2,
            ],
            [
                'title' => 'Layanan Informasi & Kontak Resmi SMP dan SMK Bina Ikhwani',
                'content' => 'Pertanyaan seputar pendaftaran PPDB maupun informasi sekolah dapat disampaikan ke nomor WhatsApp unit SMP (0877-3057-4913) atau SMK (0857-8085-0310) maupun melalui fitur pengingat WhatsApp pada portal calon siswa.',
                'target_audience' => 'public',
                'daysAgo' => 4,
            ],
        ];

        foreach ($announcementsData as $ann) {
            Announcement::updateOrCreate(
                ['title' => $ann['title']],
                [
                    'school_profile_id' => null,
                    'user_id' => $admin->id,
                    'content' => $ann['content'],
                    'target_audience' => $ann['target_audience'],
                    'announcement_date' => now()->subDays($ann['daysAgo'])->toDateString(),
                    'status' => 'published',
                ]
            );
        }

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
