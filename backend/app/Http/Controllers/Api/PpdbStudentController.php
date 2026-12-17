<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Major;
use App\Models\Registration;
use App\Models\RegistrationDocument;
use App\Models\RegistrationStatusHistory;
use App\Models\SchoolProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PpdbStudentController extends Controller
{
    public const REQUIRED_DOCUMENTS_ON_SUBMIT = ['kk', 'akta_kelahiran', 'rapor', 'pas_foto'];

    public static function documentCatalog(): array
    {
        return [
            ['type' => 'kk', 'label' => 'Kartu Keluarga (KK)', 'required' => true],
            ['type' => 'akta_kelahiran', 'label' => 'Akta Kelahiran Calon Siswa', 'required' => true],
            ['type' => 'rapor', 'label' => 'Rapor / Nilai Terakhir', 'required' => true],
            ['type' => 'pas_foto', 'label' => 'Pas Foto Formal 3x4', 'required' => true],
            ['type' => 'ijazah_skl', 'label' => 'Ijazah / Surat Keterangan Lulus (SKL)', 'required' => false],
            ['type' => 'sertifikat_prestasi', 'label' => 'Sertifikat Prestasi (Opsional)', 'required' => false],
        ];
    }

    public function myRegistration(Request $request): JsonResponse
    {
        $registration = Registration::with([
            'schoolProfile:id,school_level,school_name,phone',
            'major:id,code,name',
            'documents',
            'statusHistories.changedByUser:id,name,role',
        ])->where('user_id', $request->user()->id)->first();

        return $this->ok([
            'registration' => $registration,
            'school_profiles' => SchoolProfile::orderBy('school_level')->get(['id', 'school_level', 'school_name', 'phone']),
            'majors' => Major::where('is_active', true)->orderBy('id')->get(['id', 'school_profile_id', 'code', 'name']),
            'document_catalog' => self::documentCatalog(),
        ]);
    }

    public function saveRegistration(Request $request): JsonResponse
    {
        $action = $request->input('action', 'draft');
        $isSubmit = $action === 'submit';

        $rules = [
            'action' => ['nullable', 'in:draft,submit'],
            'school_profile_id' => ['required', 'exists:school_profiles,id'],
            'major_id' => ['nullable', 'exists:majors,id'],
            'full_name' => ['required', 'string', 'min:3', 'max:150'],
            'nisn' => [$isSubmit ? 'required' : 'nullable', 'digits:10'],
            'nik' => [$isSubmit ? 'required' : 'nullable', 'digits:16'],
            'birth_place' => [$isSubmit ? 'required' : 'nullable', 'string', 'max:100'],
            'birth_date' => [$isSubmit ? 'required' : 'nullable', 'date', 'before:today'],
            'gender' => [$isSubmit ? 'required' : 'nullable', 'in:L,P'],
            'address' => [$isSubmit ? 'required' : 'nullable', 'string', 'max:500'],
            'origin_school' => [$isSubmit ? 'required' : 'nullable', 'string', 'max:150'],
            'parent_name' => [$isSubmit ? 'required' : 'nullable', 'string', 'max:150'],
            'parent_phone' => [$isSubmit ? 'required' : 'nullable', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
        ];

        $validated = $request->validate($rules, [
            'nisn.digits' => 'NISN harus terdiri dari tepat 10 digit angka.',
            'nik.digits' => 'NIK harus terdiri dari tepat 16 digit angka.',
            'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
            'parent_phone.min' => 'Nomor WhatsApp wali minimal 8 digit angka.',
            'parent_phone.regex' => 'Nomor WhatsApp wali hanya boleh berisi angka.',
        ]);

        $schoolProfile = SchoolProfile::findOrFail($validated['school_profile_id']);
        $majorId = null;

        if ($schoolProfile->school_level === 'SMK') {
            if ($isSubmit && empty($validated['major_id'])) {
                return $this->fail('Kompetensi keahlian (jurusan) SMK wajib dipilih sebelum mengirim pendaftaran.', 422, [
                    'major_id' => ['Kompetensi keahlian wajib dipilih untuk jenjang SMK.'],
                ]);
            }
            if (! empty($validated['major_id'])) {
                $major = Major::where('id', $validated['major_id'])
                    ->where('school_profile_id', $schoolProfile->id)
                    ->where('is_active', true)
                    ->first();
                if (! $major) {
                    return $this->fail('Kompetensi keahlian tidak valid untuk jenjang SMK yang dipilih.', 422, [
                        'major_id' => ['Pilihan kompetensi keahlian tidak valid.'],
                    ]);
                }
                $majorId = $major->id;
            }
        }

        $user = $request->user();
        $existing = Registration::with('documents')->where('user_id', $user->id)->first();

        if ($existing && in_array($existing->status, ['Sedang Diproses', 'Diterima', 'Ditolak'], true)) {
            return $this->fail('Data pendaftaran yang sedang diproses atau sudah diputuskan tidak dapat diubah.', 422);
        }

        if ($isSubmit) {
            $uploadedTypes = $existing ? $existing->documents->pluck('document_type')->all() : [];
            $missing = array_values(array_diff(self::REQUIRED_DOCUMENTS_ON_SUBMIT, $uploadedTypes));
            if ($missing !== []) {
                return $this->fail('Lengkapi seluruh dokumen wajib (KK, Akta Kelahiran, Rapor, Pas Foto) sebelum mengirim pendaftaran.', 422, [
                    'documents' => ['Dokumen wajib belum lengkap: '.implode(', ', $missing)],
                ]);
            }
        }

        $registration = DB::transaction(function () use ($user, $existing, $validated, $schoolProfile, $majorId, $isSubmit) {
            $previousStatus = $existing?->status;
            $data = [
                'user_id' => $user->id,
                'school_profile_id' => $schoolProfile->id,
                'major_id' => $majorId,
                'full_name' => $validated['full_name'],
                'nisn' => $validated['nisn'] ?? null,
                'nik' => $validated['nik'] ?? null,
                'birth_place' => $validated['birth_place'] ?? null,
                'birth_date' => $validated['birth_date'] ?? null,
                'gender' => $validated['gender'] ?? null,
                'address' => $validated['address'] ?? null,
                'origin_school' => $validated['origin_school'] ?? null,
                'parent_name' => $validated['parent_name'] ?? null,
                'parent_phone' => $validated['parent_phone'] ?? null,
            ];

            if ($isSubmit) {
                $data['status'] = 'Menunggu Verifikasi';
                $data['submitted_at'] = $existing?->submitted_at ?? now();
                if (! $existing?->registration_number) {
                    $data['registration_number'] = $this->generateRegistrationNumber();
                }
            } elseif (! $existing) {
                $data['status'] = 'draft';
            }

            $registration = Registration::updateOrCreate(['user_id' => $user->id], $data);

            if ($isSubmit) {
                RegistrationStatusHistory::create([
                    'registration_id' => $registration->id,
                    'changed_by' => $user->id,
                    'previous_status' => $previousStatus,
                    'new_status' => 'Menunggu Verifikasi',
                    'notes' => $previousStatus === 'Perlu Perbaikan'
                        ? 'Calon peserta didik mengirim ulang pembaruan data/berkas PPDB.'
                        : 'Calon peserta didik mengirim formulir dan dokumen persyaratan PPDB.',
                ]);
            }

            return $registration;
        });

        $registration->load(['schoolProfile:id,school_level,school_name,phone', 'major:id,code,name', 'documents', 'statusHistories.changedByUser:id,name,role']);

        return $this->ok($registration, $isSubmit ? 'Pendaftaran PPDB berhasil dikirim untuk verifikasi panitia.' : 'Draf pendaftaran berhasil disimpan.');
    }

    public function uploadDocument(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'document_type' => ['required', 'in:kk,akta_kelahiran,ijazah_skl,rapor,pas_foto,sertifikat_prestasi'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
        ], [
            'file.mimes' => 'Format dokumen harus PDF, JPG, JPEG, atau PNG.',
            'file.max' => 'Ukuran maksimal setiap dokumen adalah 2 MB.',
        ]);

        $user = $request->user();
        $registration = Registration::where('user_id', $user->id)->first();

        if (! $registration) {
            return $this->fail('Simpan draf formulir pendaftaran terlebih dahulu sebelum mengunggah dokumen.', 422);
        }

        if (in_array($registration->status, ['Diterima', 'Ditolak'], true)) {
            return $this->fail('Dokumen tidak dapat diubah setelah keputusan seleksi final.', 422);
        }

        $file = $request->file('file');
        $path = Storage::disk('local')->putFile('private/ppdb/'.$registration->id, $file);

        $existingDoc = RegistrationDocument::where('registration_id', $registration->id)
            ->where('document_type', $validated['document_type'])
            ->first();

        if ($existingDoc && Storage::disk('local')->exists($existingDoc->file_path)) {
            Storage::disk('local')->delete($existingDoc->file_path);
        }

        $document = RegistrationDocument::updateOrCreate(
            [
                'registration_id' => $registration->id,
                'document_type' => $validated['document_type'],
            ],
            [
                'file_path' => $path,
                'original_name' => basename($file->getClientOriginalName()),
                'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
                'file_size' => $file->getSize() ?: 0,
                'verification_status' => 'pending',
                'review_notes' => null,
                'uploaded_at' => now(),
            ]
        );

        return $this->ok($document, 'Dokumen persyaratan berhasil diunggah secara aman.');
    }

    public function downloadDocument(Request $request, int $documentId): BinaryFileResponse|JsonResponse
    {
        $document = RegistrationDocument::with('registration')->findOrFail($documentId);

        if ($document->registration->user_id !== $request->user()->id) {
            return $this->fail('Anda tidak berhak mengakses dokumen milik pendaftar lain.', 403);
        }

        if (! Storage::disk('local')->exists($document->file_path)) {
            return $this->fail('Berkas dokumen tidak ditemukan di penyimpanan.', 404);
        }

        return response()->file(Storage::disk('local')->path($document->file_path), [
            'Content-Type' => $document->mime_type,
        ]);
    }

    public function summary(Request $request): JsonResponse
    {
        $registration = Registration::with([
            'user:id,name,email,phone',
            'schoolProfile:id,school_level,school_name,address,phone,email',
            'major:id,code,name',
            'documents:id,registration_id,document_type,original_name,verification_status,uploaded_at',
            'statusHistories',
        ])->where('user_id', $request->user()->id)->first();

        if (! $registration) {
            return $this->fail('Anda belum memiliki data pendaftaran PPDB.', 404);
        }

        return $this->ok($registration);
    }

    private function generateRegistrationNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "PPDB-{$year}-";

        $last = Registration::where('registration_number', 'like', $prefix.'%')
            ->orderByDesc('registration_number')
            ->lockForUpdate()
            ->first();

        $nextSeq = $last ? ((int) substr($last->registration_number, -4)) + 1 : 1;

        return $prefix.str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);
    }
}
