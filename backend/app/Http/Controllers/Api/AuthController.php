<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['required', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.unique' => 'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.',
            'phone.required' => 'Nomor WhatsApp/telepon wajib diisi.',
            'phone.min' => 'Nomor WhatsApp minimal 8 karakter.',
            'phone.regex' => 'Nomor WhatsApp hanya boleh berisi angka.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        // Registrasi mandiri selalu dikunci ke peran calon siswa.
        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'phone' => $validated['phone'],
            'password' => Hash::make($validated['password']),
            'role' => 'student',
            'is_active' => true,
        ]);

        $token = $user->createToken('bi-one-spa')->plainTextToken;

        return $this->ok([
            'user' => $this->formatUser($user),
            'token' => $token,
        ], 'Registrasi akun calon peserta didik berhasil.', 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', strtolower($validated['email']))->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return $this->fail('Email atau kata sandi tidak sesuai.', 422, [
                'email' => ['Email atau kata sandi tidak sesuai.'],
            ]);
        }

        if (! $user->is_active) {
            return $this->fail('Akun Anda sedang dinonaktifkan.', 403);
        }

        $token = $user->createToken('bi-one-spa')->plainTextToken;

        return $this->ok([
            'user' => $this->formatUser($user),
            'token' => $token,
        ], 'Berhasil masuk ke portal BI ONE.');
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();
        if ($token) {
            $token->delete();
        }

        return $this->ok(null, 'Berhasil keluar dari akun.');
    }

    public function me(Request $request): JsonResponse
    {
        return $this->ok($this->formatUser($request->user()));
    }

    public function updateMe(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'phone' => ['nullable', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'current_password' => ['nullable', 'required_with:new_password', 'string'],
            'new_password' => ['nullable', 'confirmed', Password::min(8)],
        ], [
            'phone.min' => 'Nomor telepon / WhatsApp minimal 8 karakter.',
            'phone.regex' => 'Nomor telepon / WhatsApp hanya boleh berisi angka.',
        ]);

        if (! empty($validated['new_password'])) {
            if (! Hash::check($validated['current_password'], $user->password)) {
                return $this->fail('Kata sandi saat ini tidak sesuai.', 422, [
                    'current_password' => ['Kata sandi saat ini tidak sesuai.'],
                ]);
            }
            $user->password = Hash::make($validated['new_password']);
        }

        $user->name = $validated['name'];
        $user->phone = $validated['phone'] ?? $user->phone;
        $user->save();

        return $this->ok($this->formatUser($user), 'Profil akun berhasil diperbarui.');
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'is_active' => $user->is_active,
        ];
    }
}
