<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SchoolProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AdminSettingsController extends Controller
{
    public function index(): JsonResponse
    {
        return $this->ok([
            'whatsapp_targets' => SchoolProfile::orderBy('school_level')
                ->get(['id', 'school_level', 'school_name', 'phone', 'email', 'updated_at']),
            'admins' => User::where('role', 'admin')
                ->orderBy('id')
                ->get(['id', 'name', 'email', 'phone', 'role', 'is_active', 'created_at', 'updated_at']),
        ]);
    }

    public function updateWhatsapp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'targets' => ['required', 'array', 'min:1'],
            'targets.*.id' => ['required', 'integer', 'exists:school_profiles,id'],
            'targets.*.phone' => ['required', 'string', 'min:8', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
        ], [
            'targets.required' => 'Data nomor WhatsApp PPDB wajib diisi.',
            'targets.*.phone.required' => 'Nomor WhatsApp tujuan PPDB wajib diisi.',
            'targets.*.phone.min' => 'Nomor WhatsApp minimal 8 karakter.',
            'targets.*.phone.max' => 'Nomor WhatsApp maksimal 30 karakter.',
            'targets.*.phone.regex' => 'Nomor WhatsApp hanya boleh berisi angka, spasi, +, -, atau tanda kurung.',
        ]);

        DB::transaction(function () use ($validated) {
            foreach ($validated['targets'] as $item) {
                $profile = SchoolProfile::findOrFail($item['id']);
                $profile->update([
                    'phone' => trim($item['phone']),
                ]);
            }
        });

        $targets = SchoolProfile::orderBy('school_level')
            ->get(['id', 'school_level', 'school_name', 'phone', 'email', 'updated_at']);

        return $this->ok([
            'whatsapp_targets' => $targets,
        ], 'Nomor WhatsApp tujuan calon siswa PPDB berhasil diperbarui.');
    }

    public function storeAdmin(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ], [
            'name.required' => 'Nama lengkap administrator wajib diisi.',
            'name.min' => 'Nama lengkap minimal 3 karakter.',
            'email.required' => 'Email administrator wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email ini sudah terdaftar pada akun lain.',
            'phone.min' => 'Nomor WhatsApp/telepon minimal 8 karakter.',
            'phone.regex' => 'Nomor WhatsApp hanya boleh berisi angka.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $admin = User::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'phone' => ! empty($validated['phone']) ? trim($validated['phone']) : null,
            'password' => Hash::make($validated['password']),
            'role' => 'admin',
            'is_active' => true,
        ]);

        return $this->ok([
            'id' => $admin->id,
            'name' => $admin->name,
            'email' => $admin->email,
            'phone' => $admin->phone,
            'role' => $admin->role,
            'is_active' => $admin->is_active,
            'created_at' => $admin->created_at,
        ], 'Akun administrator baru berhasil ditambahkan.', 201);
    }

    public function updateAdmin(Request $request, int $id): JsonResponse
    {
        $target = User::where('role', 'admin')->findOrFail($id);

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        if (! $validated['is_active'] && $target->id === $request->user()->id) {
            return $this->fail('Anda tidak dapat menonaktifkan akun administrator yang sedang aktif digunakan.', 422);
        }

        if (! $validated['is_active']) {
            $otherActiveAdmins = User::where('role', 'admin')
                ->where('id', '!=', $target->id)
                ->where('is_active', true)
                ->count();

            if ($otherActiveAdmins < 1) {
                return $this->fail('Minimal harus ada satu akun administrator yang tetap aktif.', 422);
            }
        }

        $target->update(['is_active' => $validated['is_active']]);
        if (! $validated['is_active']) {
            $target->tokens()->delete();
        }

        return $this->ok([
            'id' => $target->id,
            'name' => $target->name,
            'email' => $target->email,
            'phone' => $target->phone,
            'role' => $target->role,
            'is_active' => $target->is_active,
            'created_at' => $target->created_at,
        ], $validated['is_active'] ? 'Akun administrator diaktifkan.' : 'Akun administrator dinonaktifkan.');
    }

    public function destroyAdmin(Request $request, int $id): JsonResponse
    {
        $target = User::where('role', 'admin')->findOrFail($id);

        if ($target->id === $request->user()->id) {
            return $this->fail('Anda tidak dapat menghapus akun administrator yang sedang Anda gunakan.', 422);
        }

        if (User::where('role', 'admin')->count() <= 1) {
            return $this->fail('Minimal harus tersisa satu akun administrator.', 422);
        }

        $target->tokens()->delete();
        $target->delete();

        return $this->ok(null, 'Akun administrator berhasil dihapus.');
    }
}
