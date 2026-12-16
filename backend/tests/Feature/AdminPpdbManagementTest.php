<?php

namespace Tests\Feature;

use App\Models\Major;
use App\Models\Registration;
use App\Models\SchoolProfile;
use App\Models\User;
use Database\Seeders\InitialDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use ZipArchive;

class AdminPpdbManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(InitialDataSeeder::class);
    }

    public function test_teacher_and_admin_can_add_filter_sort_delete_and_export_ppdb(): void
    {
        $teacher = User::where('role', 'teacher')->firstOrFail();
        $student = User::where('role', 'student')->firstOrFail();
        $smp = SchoolProfile::where('school_level', 'SMP')->firstOrFail();
        $smk = SchoolProfile::where('school_level', 'SMK')->firstOrFail();
        $major = Major::where('school_profile_id', $smk->id)->firstOrFail();

        // Student tetap dilarang mengakses pusat data PPDB
        $this->actingAs($student, 'sanctum')
            ->postJson('/api/v1/admin/ppdb/registrations', [])
            ->assertForbidden();

        // Validasi SMK wajib jurusan
        $this->actingAs($teacher, 'sanctum')
            ->postJson('/api/v1/admin/ppdb/registrations', [
                'school_profile_id' => $smk->id,
                'full_name' => 'Siswa SMK Tanpa Jurusan',
                'batch' => 'Gelombang I TA 2026/2027',
                'status' => 'Diterima',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['major_id']);

        // Tambah manual arsip TA 2025/2026 (2025)
        $res2025 = $this->actingAs($teacher, 'sanctum')
            ->postJson('/api/v1/admin/ppdb/registrations', [
                'school_profile_id' => $smp->id,
                'full_name' => 'Budi Santoso Arsip',
                'nisn' => '0091234567',
                'nik' => '3201010101010001',
                'origin_school' => 'SDN Dramaga 01',
                'parent_name' => 'Pak Santoso',
                'parent_phone' => '081234567801',
                'batch' => 'Gelombang I TA 2025/2026',
                'status' => 'Diterima',
                'submitted_at' => '2025-08-15',
            ]);

        $res2025->assertCreated()
            ->assertJsonPath('data.full_name', 'Budi Santoso Arsip');

        $id2025 = $res2025->json('data.id');
        $this->assertStringStartsWith('PPDB-2025-', $res2025->json('data.registration_number'));

        // Tambah manual TA 2026/2027 (2026)
        $res2026 = $this->actingAs($teacher, 'sanctum')
            ->postJson('/api/v1/admin/ppdb/registrations', [
                'school_profile_id' => $smk->id,
                'major_id' => $major->id,
                'full_name' => 'Ani Wijaya Baru',
                'nisn' => '0089876543',
                'nik' => '3201020202020002',
                'batch' => 'Gelombang I TA 2026/2027',
                'status' => 'Menunggu Verifikasi',
                'submitted_at' => '2026-12-10',
            ]);

        $res2026->assertCreated()
            ->assertJsonPath('data.major.id', $major->id);

        // Filter 1 tahun ajaran 2025/2026 hanya mengembalikan Budi
        $filterTa = $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations?academic_year=2025/2026')
            ->assertOk();

        $namesTa = collect($filterTa->json('data'))->pluck('full_name')->all();
        $this->assertSame(['Budi Santoso Arsip'], $namesTa);

        // Filter 1 tahun kalender 2026 & sort oldest
        $filterYear = $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations?year=2026&sort=oldest')
            ->assertOk();

        $names2026 = collect($filterYear->json('data'))->pluck('full_name')->all();
        $this->assertContains('Ani Wijaya Baru', $names2026);
        $this->assertNotContains('Budi Santoso Arsip', $names2026);

        // Ekspor Excel (.xlsx) untuk TA 2025/2026
        $exportRes = $this->actingAs($teacher, 'sanctum')
            ->get('/api/v1/admin/ppdb/registrations/export?academic_year=2025/2026');

        $exportRes->assertOk();
        $this->assertStringContainsString(
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            (string) $exportRes->headers->get('content-type')
        );

        $tmpXlsx = tempnam(sys_get_temp_dir(), 'test_xlsx_');
        file_put_contents($tmpXlsx, $exportRes->getContent());

        $zip = new ZipArchive();
        $this->assertTrue($zip->open($tmpXlsx) === true);
        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();
        @unlink($tmpXlsx);

        $this->assertIsString($sheetXml);
        $this->assertStringContainsString('Budi Santoso Arsip', $sheetXml);
        $this->assertStringContainsString('3201010101010001', $sheetXml);
        $this->assertStringNotContainsString('Ani Wijaya Baru', $sheetXml);

        // Hapus data manual 2025
        $this->actingAs($teacher, 'sanctum')
            ->deleteJson("/api/v1/admin/ppdb/registrations/{$id2025}")
            ->assertOk();

        $this->assertNull(Registration::find($id2025));
    }
}
