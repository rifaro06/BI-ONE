<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminTeacherController extends Controller
{
    public function index(): JsonResponse
    {
        $teachers = Teacher::with(['schoolProfile:id,school_level', 'user:id,email,is_active'])
            ->latest('id')
            ->get();

        return $this->ok($teachers);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'unit_scope' => ['required', 'in:SMP,SMK,UMUM'],
            'name' => ['required', 'string', 'min:3', 'max:150'],
            'nip' => ['nullable', 'string', 'max:40'],
            'subject' => ['nullable', 'string', 'max:120'],
            'position' => ['required', 'string', 'max:120'],
            'education' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'status' => ['required', 'in:active,inactive'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'create_account' => ['boolean'],
            'account_email' => ['nullable', 'required_if:create_account,1,true', 'email', 'max:150', 'unique:users,email'],
            'account_password' => ['nullable', 'string', 'min:8'],
        ]);

        $generatedPassword = null;

        $teacher = DB::transaction(function () use ($request, $validated, &$generatedPassword) {
            $userId = null;

            if (! empty($validated['create_account'])) {
                $rawPassword = $validated['account_password'] ?? Str::password(12);
                if (empty($validated['account_password'])) {
                    $generatedPassword = $rawPassword;
                }
                $user = User::create([
                    'name' => $validated['name'],
                    'email' => strtolower($validated['account_email']),
                    'password' => Hash::make($rawPassword),
                    'role' => 'teacher',
                    'is_active' => true,
                ]);
                $userId = $user->id;
            }

            $photoPath = $request->hasFile('photo')
                ? $request->file('photo')->store('teachers', 'public')
                : null;

            return Teacher::create([
                'user_id' => $userId,
                'school_profile_id' => $validated['school_profile_id'] ?? null,
                'unit_scope' => $validated['unit_scope'],
                'name' => $validated['name'],
                'nip' => $validated['nip'] ?? null,
                'subject' => $validated['subject'] ?? null,
                'position' => $validated['position'],
                'education' => $validated['education'] ?? null,
                'bio' => $validated['bio'] ?? null,
                'contact_email' => $validated['contact_email'] ?? null,
                'photo' => $photoPath,
                'status' => $validated['status'],
            ]);
        });

        $payload = $teacher->load(['schoolProfile:id,school_level', 'user:id,email,is_active'])->toArray();
        if ($generatedPassword) {
            $payload['generated_password'] = $generatedPassword;
        }

        return $this->ok($payload, 'Data guru berhasil ditambahkan.', 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $teacher = Teacher::findOrFail($id);

        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'unit_scope' => ['required', 'in:SMP,SMK,UMUM'],
            'name' => ['required', 'string', 'min:3', 'max:150'],
            'nip' => ['nullable', 'string', 'max:40'],
            'subject' => ['nullable', 'string', 'max:120'],
            'position' => ['required', 'string', 'max:120'],
            'education' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'status' => ['required', 'in:active,inactive'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('photo')) {
            if ($teacher->photo && Storage::disk('public')->exists($teacher->photo)) {
                Storage::disk('public')->delete($teacher->photo);
            }
            $validated['photo'] = $request->file('photo')->store('teachers', 'public');
        }

        $teacher->update($validated);
        if ($teacher->user) {
            $teacher->user->update(['name' => $validated['name']]);
        }

        return $this->ok($teacher->load(['schoolProfile:id,school_level', 'user:id,email,is_active']), 'Data guru berhasil diperbarui.');
    }

    public function destroy(int $id): JsonResponse
    {
        $teacher = Teacher::findOrFail($id);
        if ($teacher->photo && Storage::disk('public')->exists($teacher->photo)) {
            Storage::disk('public')->delete($teacher->photo);
        }
        $teacher->delete();

        return $this->ok(null, 'Data guru berhasil dihapus.');
    }
}
