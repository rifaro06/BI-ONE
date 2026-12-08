<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TeacherProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $teacher = Teacher::with(['schoolProfile:id,school_level,school_name', 'user:id,name,email,phone'])
            ->where('user_id', $request->user()->id)
            ->first();

        if (! $teacher) {
            return $this->fail('Profil guru belum ditautkan ke akun Anda. Hubungi administrator sekolah.', 404);
        }

        return $this->ok($teacher);
    }

    public function update(Request $request): JsonResponse
    {
        $teacher = Teacher::where('user_id', $request->user()->id)->first();

        if (! $teacher) {
            return $this->fail('Profil guru belum ditautkan ke akun Anda.', 404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:150'],
            'subject' => ['nullable', 'string', 'max:120'],
            'position' => ['required', 'string', 'max:120'],
            'education' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string', 'max:1500'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('photo')) {
            if ($teacher->photo && Storage::disk('public')->exists($teacher->photo)) {
                Storage::disk('public')->delete($teacher->photo);
            }
            $validated['photo'] = $request->file('photo')->store('teachers', 'public');
        }

        $teacher->update($validated);
        $request->user()->update(['name' => $validated['name']]);

        return $this->ok($teacher->fresh('schoolProfile:id,school_level,school_name'), 'Profil guru berhasil diperbarui.');
    }
}
