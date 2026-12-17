<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\InitialDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthAndRoleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(InitialDataSeeder::class);
    }

    public function test_student_can_register_and_always_gets_student_role(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Ahmad Siswa Baru',
            'email' => 'ahmad.siswa@example.com',
            'phone' => '081234567890',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
            'role' => 'admin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'student');

        $this->assertDatabaseHas('users', [
            'email' => 'ahmad.siswa@example.com',
            'role' => 'student',
        ]);
    }

    public function test_role_middleware_enforces_strict_boundaries(): void
    {
        $student = User::where('role', 'student')->firstOrFail();
        $teacher = User::where('role', 'teacher')->firstOrFail();
        $admin = User::where('role', 'admin')->firstOrFail();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/teacher/dashboard')
            ->assertForbidden();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/teacher/profile')
            ->assertForbidden();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/admin/news')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/ppdb/my-registration')
            ->assertForbidden();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/ppdb/registrations')
            ->assertOk();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/teachers')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/teacher/dashboard')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/news')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/events')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/galleries')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/school-profiles')
            ->assertForbidden();

        $this->actingAs($teacher, 'sanctum')
            ->getJson('/api/v1/admin/majors')
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_user_can_login_and_logout(): void
    {
        $user = User::create([
            'name' => 'Penguji Login',
            'email' => 'uji.login@example.com',
            'phone' => '081299998888',
            'password' => Hash::make('StrongPass123'),
            'role' => 'student',
            'is_active' => true,
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'StrongPass123',
        ]);

        $login->assertOk()->assertJsonStructure(['data' => ['token', 'user']]);
        $token = $login->json('data.token');

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertOk();
        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertOk();
    }

    public function test_invalid_letters_in_phone_nik_and_nisn_are_rejected(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Penguji Format Salah',
            'email' => 'salah.format@example.com',
            'phone' => 'abc1234567',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['phone']);

        $student = User::where('role', 'student')->firstOrFail();
        $schoolProfileId = \App\Models\SchoolProfile::firstOrFail()->id;

        $this->actingAs($student, 'sanctum')
            ->postJson('/api/v1/ppdb/my-registration', [
                'action' => 'draft',
                'school_profile_id' => $schoolProfileId,
                'full_name' => 'Penguji Draft',
                'nisn' => 'abc1234567',
                'nik' => 'fasdfsdfaf',
                'parent_phone' => 'wa-tidak-valid',
            ])->assertStatus(422)
            ->assertJsonValidationErrors(['nisn', 'nik', 'parent_phone']);
    }
}
