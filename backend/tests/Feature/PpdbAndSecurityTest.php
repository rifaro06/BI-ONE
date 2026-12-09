<?php

namespace Tests\Feature;

use App\Models\Major;
use App\Models\RegistrationDocument;
use App\Models\SchoolProfile;
use App\Models\User;
use Database\Seeders\InitialDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PpdbAndSecurityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::fake('public');
        $this->seed(InitialDataSeeder::class);
    }

    public function test_smk_registration_requires_major_and_private_upload_blocks_idor(): void
    {
        $studentA = User::where('role', 'student')->firstOrFail();
        $studentB = User::create([
            'name' => 'Siswa B',
            'email' => 'siswab@example.com',
            'phone' => '081200001111',
            'password' => Hash::make('SecretPass123'),
            'role' => 'student',
            'is_active' => true,
        ]);
        $admin = User::where('role', 'admin')->firstOrFail();

        $smk = SchoolProfile::where('school_level', 'SMK')->firstOrFail();
        $major = Major::where('school_profile_id', $smk->id)->firstOrFail();

        // Simpan draf awal
        $this->actingAs($studentA, 'sanctum')
            ->postJson('/api/v1/ppdb/my-registration', [
                'action' => 'draft',
                'school_profile_id' => $smk->id,
                'full_name' => 'Calon Siswa A',
            ])->assertOk();

        // Submit tanpa major dan tanpa dokumen harus gagal 422
        $this->actingAs($studentA, 'sanctum')
            ->postJson('/api/v1/ppdb/my-registration', [
                'action' => 'submit',
                'school_profile_id' => $smk->id,
                'full_name' => 'Calon Siswa A',
                'nisn' => '0123456789',
                'nik' => '3201010101010001',
                'birth_place' => 'Bogor',
                'birth_date' => '2010-05-12',
                'gender' => 'L',
                'address' => 'Dramaga, Kab. Bogor',
                'origin_school' => 'SMP Negeri 1 Dramaga',
                'parent_name' => 'Bapak Ahmad',
                'parent_phone' => '08123456789',
            ])->assertStatus(422);

        // Unggah 4 dokumen wajib ke private storage
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
        foreach (['kk', 'akta_kelahiran', 'rapor', 'pas_foto'] as $type) {
            $file = $type === 'pas_foto'
                ? UploadedFile::fake()->createWithContent('pas_foto.png', $tinyPng)
                : UploadedFile::fake()->create("{$type}.pdf", 200, 'application/pdf');

            $this->actingAs($studentA, 'sanctum')
                ->postJson('/api/v1/ppdb/documents', [
                    'document_type' => $type,
                    'file' => $file,
                ])->assertOk();
        }

        // Pastikan file disimpan di disk local (privat), bukan public
        $doc = RegistrationDocument::whereHas('registration', fn ($q) => $q->where('user_id', $studentA->id))->firstOrFail();
        Storage::disk('local')->assertExists($doc->file_path);
        Storage::disk('public')->assertMissing($doc->file_path);

        // Submit final berhasil dan menghasilkan nomor PPDB & riwayat
        $submit = $this->actingAs($studentA, 'sanctum')
            ->postJson('/api/v1/ppdb/my-registration', [
                'action' => 'submit',
                'school_profile_id' => $smk->id,
                'major_id' => $major->id,
                'full_name' => 'Calon Siswa A',
                'nisn' => '0123456789',
                'nik' => '3201010101010001',
                'birth_place' => 'Bogor',
                'birth_date' => '2010-05-12',
                'gender' => 'L',
                'address' => 'Dramaga, Kab. Bogor',
                'origin_school' => 'SMP Negeri 1 Dramaga',
                'parent_name' => 'Bapak Ahmad',
                'parent_phone' => '08123456789',
            ]);

        $submit->assertOk()
            ->assertJsonPath('data.status', 'Menunggu Verifikasi');
        $this->assertNotEmpty($submit->json('data.school_profile.phone'));
        $regId = $submit->json('data.id');
        $this->assertStringStartsWith('PPDB-', $submit->json('data.registration_number'));

        $this->actingAs($studentA, 'sanctum')
            ->getJson('/api/v1/ppdb/my-registration')
            ->assertOk()
            ->assertJsonPath('data.registration.school_profile.phone', $smk->phone);

        // Pembaruan nomor WhatsApp/telepon sekolah oleh admin langsung terlihat pada data PPDB siswa
        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/school-profiles/{$smk->id}", [
                'school_name' => $smk->school_name,
                'phone' => '0812-3344-5566',
                'verification_status' => $smk->verification_status,
            ])->assertOk();

        $this->actingAs($studentA, 'sanctum')
            ->getJson('/api/v1/ppdb/my-registration')
            ->assertOk()
            ->assertJsonPath('data.registration.school_profile.phone', '0812-3344-5566');

        // Anti-IDOR: Siswa B tidak boleh mengakses dokumen Siswa A
        $this->actingAs($studentB, 'sanctum')
            ->getJson("/api/v1/ppdb/documents/{$doc->id}/file")
            ->assertForbidden();

        // Pemilik berhak mengakses dokumennya sendiri
        $this->actingAs($studentA, 'sanctum')
            ->get("/api/v1/ppdb/documents/{$doc->id}/file")
            ->assertOk();

        // Admin dapat melihat berkas, memverifikasi, dan memperbarui status
        $this->actingAs($admin, 'sanctum')
            ->get("/api/v1/admin/ppdb/documents/{$doc->id}/file")
            ->assertOk();

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/ppdb/documents/{$doc->id}/verify", [
                'verification_status' => 'verified',
                'review_notes' => 'Terbaca jelas.',
            ])->assertOk();

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/ppdb/registrations/{$regId}/status", [
                'status' => 'Diterima',
                'notes' => 'Berkas lengkap dan lulus verifikasi.',
            ])->assertOk()
            ->assertJsonPath('data.status', 'Diterima');

        $this->assertDatabaseHas('registration_status_histories', [
            'registration_id' => $regId,
            'new_status' => 'Diterima',
        ]);

        $allStatusResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations?status=ALL')
            ->assertOk();

        $allIds = collect($allStatusResponse->json('data'))->pluck('id')->all();
        $this->assertContains($regId, $allIds);

        $acceptedResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations?status=Diterima')
            ->assertOk();

        $acceptedIds = collect($acceptedResponse->json('data'))->pluck('id')->all();
        $this->assertContains($regId, $acceptedIds);

        $rejectedResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations?status=Ditolak')
            ->assertOk();

        $rejectedIds = collect($rejectedResponse->json('data'))->pluck('id')->all();
        $this->assertNotContains($regId, $rejectedIds);
    }
}
