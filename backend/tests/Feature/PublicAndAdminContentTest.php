<?php

namespace Tests\Feature;

use App\Models\NewsArticle;
use App\Models\User;
use Database\Seeders\InitialDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicAndAdminContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::fake('public');
        $this->seed(InitialDataSeeder::class);
    }

    public function test_public_endpoints_expose_smp_and_smk_only_and_hide_draft_news(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();

        NewsArticle::create([
            'user_id' => $admin->id,
            'title' => 'Artikel Draf Internal',
            'slug' => 'artikel-draf-internal',
            'category' => 'Umum',
            'content' => 'Belum terbit.',
            'status' => 'draft',
        ]);

        $profiles = $this->getJson('/api/v1/public/profiles')->assertOk();
        $levels = collect($profiles->json('data'))->pluck('school_level')->all();
        $this->assertEqualsCanonicalizing(['SMP', 'SMK'], $levels);

        $news = $this->getJson('/api/v1/public/news')->assertOk();
        $titles = collect($news->json('data'))->pluck('title')->all();
        $this->assertNotContains('Artikel Draf Internal', $titles);
    }

    public function test_teacher_can_update_own_profile(): void
    {
        $teacherUser = User::where('role', 'teacher')->firstOrFail();

        $this->actingAs($teacherUser, 'sanctum')
            ->putJson('/api/v1/teacher/profile', [
                'name' => 'Contoh Guru Diperbarui',
                'subject' => 'Bahasa Indonesia',
                'position' => 'Guru Mata Pelajaran',
                'education' => 'S1 Pendidikan Bahasa',
                'bio' => 'Profil diperbarui oleh guru.',
            ])->assertOk()
            ->assertJsonPath('data.name', 'Contoh Guru Diperbarui');
    }

    public function test_admin_can_crud_news_and_upload_image_without_gd(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');

        $created = $this->actingAs($admin, 'sanctum')
            ->post('/api/v1/admin/news', [
                'title' => 'Uji Terbit Berita Sekolah',
                'category' => 'Kegiatan',
                'content' => 'Konten uji terbit berita.',
                'status' => 'published',
                'thumbnail' => \Illuminate\Http\UploadedFile::fake()->createWithContent('thumb.png', $tinyPng),
            ], ['Accept' => 'application/json']);

        $created->assertCreated()
            ->assertJsonPath('data.status', 'published');

        $this->getJson('/api/v1/public/news/'.$created->json('data.slug'))
            ->assertOk()
            ->assertJsonPath('data.article.title', 'Uji Terbit Berita Sekolah');
    }

    public function test_public_galleries_filter_by_category_and_admin_can_update_gallery_caption(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $teacherUser = User::where('role', 'teacher')->firstOrFail();

        $res = $this->getJson('/api/v1/public/galleries?category=Akademik')->assertOk();
        $galleries = collect($res->json('data'));
        $this->assertGreaterThan(0, $galleries->count());
        foreach ($galleries as $item) {
            $this->assertSame('Akademik', $item['activity']['category']);
        }

        $firstId = $galleries->first()['id'];
        $this->actingAs($teacherUser, 'sanctum')
            ->putJson("/api/v1/admin/galleries/{$firstId}", [
                'title' => 'Tidak Diizinkan Untuk Guru',
            ])->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/galleries/{$firstId}", [
                'title' => 'Judul Galeri Diperbarui',
                'caption' => 'Deskripsi foto kegiatan diperbarui oleh admin.',
            ])->assertOk()
            ->assertJsonPath('data.title', 'Judul Galeri Diperbarui')
            ->assertJsonPath('data.caption', 'Deskripsi foto kegiatan diperbarui oleh admin.');
    }
}
