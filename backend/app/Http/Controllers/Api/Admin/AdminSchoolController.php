<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Models\Major;
use App\Models\SchoolProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminSchoolController extends Controller
{
    public function profiles(): JsonResponse
    {
        return $this->ok(SchoolProfile::with('majors')->orderBy('school_level')->get());
    }

    public function updateProfile(Request $request, int $id): JsonResponse
    {
        $profile = SchoolProfile::findOrFail($id);

        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:150'],
            'npsn' => ['nullable', 'regex:/^\d{6,12}$/'],
            'accreditation' => ['nullable', 'string', 'max:50'],
            'principal_name' => ['nullable', 'string', 'max:150'],
            'welcome_message' => ['nullable', 'string'],
            'history' => ['nullable', 'string'],
            'vision' => ['nullable', 'string'],
            'mission' => ['nullable', 'string'],
            'address' => ['nullable', 'string'],
            'postal_code' => ['nullable', 'regex:/^\d{5,10}$/'],
            'phone' => ['nullable', 'string', 'min:8', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'verification_status' => ['required', 'in:verified,needs_confirmation'],
        ], [
            'npsn.regex' => 'NPSN harus terdiri dari 6–12 digit angka.',
            'postal_code.regex' => 'Kode pos harus berupa angka.',
            'phone.min' => 'Nomor telepon / WhatsApp minimal 8 karakter.',
            'phone.regex' => 'Nomor telepon / WhatsApp hanya boleh berisi angka.',
        ]);

        $profile->update($validated);

        return $this->ok($profile, 'Profil sekolah berhasil diperbarui.');
    }

    public function majors(): JsonResponse
    {
        return $this->ok(Major::with('schoolProfile:id,school_level,school_name')->orderBy('id')->get());
    }

    public function storeMajor(Request $request): JsonResponse
    {
        $smkProfile = SchoolProfile::where('school_level', 'SMK')->firstOrFail();

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20', 'unique:majors,code'],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'career_prospects' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $major = Major::create([
            'school_profile_id' => $smkProfile->id,
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'career_prospects' => $validated['career_prospects'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return $this->ok($major, 'Program keahlian SMK berhasil ditambahkan.', 201);
    }

    public function updateMajor(Request $request, int $id): JsonResponse
    {
        $major = Major::findOrFail($id);

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20', 'unique:majors,code,'.$major->id],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'career_prospects' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $major->update([
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'career_prospects' => $validated['career_prospects'] ?? null,
            'is_active' => $validated['is_active'] ?? $major->is_active,
        ]);

        return $this->ok($major, 'Program keahlian SMK berhasil diperbarui.');
    }

    public function destroyMajor(int $id): JsonResponse
    {
        $major = Major::findOrFail($id);
        $major->delete();

        return $this->ok(null, 'Program keahlian berhasil dihapus.');
    }

    public function facilities(): JsonResponse
    {
        return $this->ok(Facility::with('schoolProfile:id,school_level')->latest('id')->get());
    }

    public function storeFacility(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
            'is_published' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('facilities', 'public');
        }

        $facility = Facility::create($validated);

        return $this->ok($facility->load('schoolProfile:id,school_level'), 'Fasilitas berhasil ditambahkan.', 201);
    }

    public function updateFacility(Request $request, int $id): JsonResponse
    {
        $facility = Facility::findOrFail($id);

        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
            'is_published' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            if ($facility->image_path && Storage::disk('public')->exists($facility->image_path)) {
                Storage::disk('public')->delete($facility->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('facilities', 'public');
        }

        $facility->update($validated);

        return $this->ok($facility->load('schoolProfile:id,school_level'), 'Fasilitas berhasil diperbarui.');
    }

    public function destroyFacility(int $id): JsonResponse
    {
        $facility = Facility::findOrFail($id);
        if ($facility->image_path && Storage::disk('public')->exists($facility->image_path)) {
            Storage::disk('public')->delete($facility->image_path);
        }
        $facility->delete();

        return $this->ok(null, 'Fasilitas berhasil dihapus.');
    }
}
