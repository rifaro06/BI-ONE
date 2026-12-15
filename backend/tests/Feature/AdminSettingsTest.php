<?php

namespace Tests\Feature;

use App\Models\SchoolProfile;
use App\Models\User;
use Database\Seeders\InitialDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminSettingsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(InitialDataSeeder::class);
    }

    public function test_only_admin_can_access_admin_settings(): void
    {
        $student = User::where('role', 'student')->firstOrFail();
        $teacher = User::where('role', 'teacher')->firstOrFail();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/admin/settings')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/settings')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->postJson('/api/v1/admin/settings/admins', [])
            ->assertForbidden();
    }

    public function test_admin_can_update_ppdb_whatsapp_targets_and_reflects_on_student_endpoint(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $student = User::where('role', 'student')->firstOrFail();
        $smp = SchoolProfile::where('school_level', 'SMP')->firstOrFail();
        $smk = SchoolProfile::where('school_level', 'SMK')->firstOrFail();

        $response = $this->actingAs($admin, 'sanctum')
            ->putJson('/api/v1/admin/settings/whatsapp', [
                'targets' => [
                    ['id' => $smp->id, 'phone' => '0812-9999-1111'],
                    ['id' => $smk->id, 'phone' => '0812-8888-2222'],
                ],
            ]);

        $response->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('school_profiles', [
            'id' => $smp->id,
            'phone' => '0812-9999-1111',
        ]);

        $studentPayload = $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/ppdb/my-registration')
            ->assertOk();

        $profiles = collect($studentPayload->json('data.school_profiles'));
        $this->assertSame('0812-9999-1111', $profiles->firstWhere('id', $smp->id)['phone']);
        $this->assertSame('0812-8888-2222', $profiles->firstWhere('id', $smk->id)['phone']);
    }

    public function test_admin_can_create_and_manage_admin_accounts_safely(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();

        $createRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/settings/admins', [
                'name' => 'Admin Kedua BI ONE',
                'email' => 'admin2@binaikhwani.sch.id',
                'phone' => '081234567899',
                'password' => 'AdminBaru123!',
                'password_confirmation' => 'AdminBaru123!',
            ]);

        $createRes->assertCreated()
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonPath('data.email', 'admin2@binaikhwani.sch.id');

        $newAdminId = $createRes->json('data.id');

        // Admin baru bisa login
        $this->postJson('/api/v1/auth/login', [
            'email' => 'admin2@binaikhwani.sch.id',
            'password' => 'AdminBaru123!',
        ])->assertOk()->assertJsonPath('data.user.role', 'admin');

        // Admin tidak bisa menonaktifkan atau menghapus akun dirinya sendiri
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/settings/admins/{$admin->id}", ['is_active' => false])
            ->assertStatus(422);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/settings/admins/{$admin->id}")
            ->assertStatus(422);

        // Admin dapat menonaktifkan & menghapus akun admin lain
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/settings/admins/{$newAdminId}", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/settings/admins/{$newAdminId}")
            ->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $newAdminId]);
    }
}
