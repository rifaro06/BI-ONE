<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Registration;
use App\Models\RegistrationDocument;
use App\Models\RegistrationStatusHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdminPpdbController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Registration::with(['schoolProfile:id,school_level,school_name', 'major:id,code,name', 'user:id,email,phone'])
            ->where('status', '!=', 'draft');

        if ($request->filled('level') && in_array(strtoupper($request->string('level')), ['SMP', 'SMK'], true)) {
            $level = strtoupper($request->string('level'));
            $query->whereHas('schoolProfile', fn ($q) => $q->where('school_level', $level));
        }

        $status = trim((string) $request->string('status'));
        if ($status !== '' && strtoupper($status) !== 'ALL') {
            $query->where('status', $status);
        }

        if ($request->filled('search')) {
            $term = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($term) {
                $q->where('full_name', 'like', $term)
                    ->orWhere('registration_number', 'like', $term)
                    ->orWhere('nisn', 'like', $term);
            });
        }

        return $this->paginated($query->latest('submitted_at')->paginate(12));
    }

    public function show(int $id): JsonResponse
    {
        $registration = Registration::with([
            'user:id,name,email,phone',
            'schoolProfile:id,school_level,school_name',
            'major:id,code,name',
            'documents',
            'statusHistories.changedByUser:id,name,role',
        ])->findOrFail($id);

        return $this->ok($registration);
    }

    public function file(int $documentId): BinaryFileResponse|JsonResponse
    {
        $document = RegistrationDocument::findOrFail($documentId);

        if (! Storage::disk('local')->exists($document->file_path)) {
            return $this->fail('Berkas dokumen tidak ditemukan di penyimpanan.', 404);
        }

        return response()->file(Storage::disk('local')->path($document->file_path), [
            'Content-Type' => $document->mime_type,
        ]);
    }

    public function verifyDocument(Request $request, int $documentId): JsonResponse
    {
        $validated = $request->validate([
            'verification_status' => ['required', 'in:pending,verified,revision_needed'],
            'review_notes' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validated['verification_status'] === 'revision_needed' && empty($validated['review_notes'])) {
            return $this->fail('Catatan revisi wajib diisi jika dokumen memerlukan perbaikan.', 422, [
                'review_notes' => ['Tuliskan alasan atau bagian yang perlu diperbaiki.'],
            ]);
        }

        $document = RegistrationDocument::findOrFail($documentId);
        $document->update([
            'verification_status' => $validated['verification_status'],
            'review_notes' => $validated['review_notes'] ?? null,
        ]);

        return $this->ok($document, 'Status verifikasi dokumen berhasil diperbarui.');
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:Menunggu Verifikasi,Perlu Perbaikan,Sedang Diproses,Diterima,Ditolak'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $registration = Registration::findOrFail($id);

        DB::transaction(function () use ($registration, $validated, $request) {
            $previous = $registration->status;
            $registration->update(['status' => $validated['status']]);

            RegistrationStatusHistory::create([
                'registration_id' => $registration->id,
                'changed_by' => $request->user()->id,
                'previous_status' => $previous,
                'new_status' => $validated['status'],
                'notes' => $validated['notes'] ?? "Status pendaftaran diperbarui oleh panitia menjadi {$validated['status']}.",
            ]);
        });

        $registration->load(['statusHistories.changedByUser:id,name,role', 'documents', 'schoolProfile', 'major']);

        return $this->ok($registration, 'Status pendaftaran berhasil diperbarui.');
    }
}
