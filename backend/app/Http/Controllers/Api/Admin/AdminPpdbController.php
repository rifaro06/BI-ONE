<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Major;
use App\Models\Registration;
use App\Models\RegistrationDocument;
use App\Models\RegistrationStatusHistory;
use App\Models\SchoolProfile;
use App\Models\User;
use App\Support\SimpleXlsxExporter;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdminPpdbController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $this->buildFilteredQuery($request);

        return $this->paginated($query->paginate(12));
    }

    public function options(): JsonResponse
    {
        $profiles = SchoolProfile::orderBy('school_level')->get(['id', 'school_level', 'school_name']);
        $majors = Major::where('is_active', true)->orderBy('id')->get(['id', 'school_profile_id', 'code', 'name']);

        $registrations = Registration::where('status', '!=', 'draft')
            ->get(['batch', 'submitted_at', 'created_at']);

        $currentYear = (int) now()->format('Y');
        $defaultAcademicYears = [];
        for ($y = $currentYear - 1; $y <= $currentYear + 1; $y++) {
            $defaultAcademicYears[] = "{$y}/".($y + 1);
        }

        $extractedAcademicYears = [];
        $extractedYears = [
            $currentYear - 1,
            $currentYear,
            $currentYear + 1,
        ];

        foreach ($registrations as $row) {
            if ($row->batch && preg_match('/(\d{4}\/\d{4})/', $row->batch, $m)) {
                $extractedAcademicYears[] = $m[1];
            }
            $refDate = $row->submitted_at ?? $row->created_at;
            if ($refDate) {
                $extractedYears[] = (int) Carbon::parse($refDate)->format('Y');
            }
        }

        $academicYears = array_values(array_unique(array_merge($defaultAcademicYears, $extractedAcademicYears)));
        rsort($academicYears, SORT_STRING);

        $years = array_values(array_unique($extractedYears));
        rsort($years, SORT_NUMERIC);

        return $this->ok([
            'school_profiles' => $profiles,
            'majors' => $majors,
            'academic_years' => $academicYears,
            'years' => array_map('strval', $years),
        ]);
    }

    public function storeManual(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['required', 'exists:school_profiles,id'],
            'major_id' => ['nullable', 'exists:majors,id'],
            'full_name' => ['required', 'string', 'min:3', 'max:150'],
            'nisn' => ['nullable', 'digits:10'],
            'nik' => ['nullable', 'digits:16'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date', 'before:today'],
            'gender' => ['nullable', 'in:L,P'],
            'address' => ['nullable', 'string', 'max:500'],
            'origin_school' => ['nullable', 'string', 'max:150'],
            'parent_name' => ['nullable', 'string', 'max:150'],
            'parent_phone' => ['nullable', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'batch' => ['required', 'string', 'max:60'],
            'status' => ['required', 'in:Menunggu Verifikasi,Perlu Perbaikan,Sedang Diproses,Diterima,Ditolak'],
            'submitted_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ], [
            'school_profile_id.required' => 'Jenjang sekolah wajib dipilih.',
            'full_name.required' => 'Nama lengkap calon siswa wajib diisi.',
            'full_name.min' => 'Nama lengkap minimal 3 karakter.',
            'nisn.digits' => 'NISN harus terdiri dari tepat 10 digit angka.',
            'nik.digits' => 'NIK harus terdiri dari tepat 16 digit angka.',
            'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
            'parent_phone.min' => 'Nomor telepon / WhatsApp minimal 8 karakter.',
            'parent_phone.regex' => 'Nomor WhatsApp wali hanya boleh berisi angka.',
            'email.email' => 'Format email tidak valid.',
            'batch.required' => 'Tahun ajaran / gelombang wajib diisi.',
            'status.required' => 'Status seleksi wajib dipilih.',
        ]);

        $schoolProfile = SchoolProfile::findOrFail($validated['school_profile_id']);
        $majorId = null;

        if ($schoolProfile->school_level === 'SMK') {
            if (empty($validated['major_id'])) {
                return $this->fail('Kompetensi keahlian (jurusan) SMK wajib dipilih.', 422, [
                    'major_id' => ['Kompetensi keahlian wajib dipilih untuk jenjang SMK.'],
                ]);
            }

            $major = Major::where('id', $validated['major_id'])
                ->where('school_profile_id', $schoolProfile->id)
                ->where('is_active', true)
                ->first();

            if (! $major) {
                return $this->fail('Kompetensi keahlian tidak valid untuk jenjang SMK.', 422, [
                    'major_id' => ['Pilihan kompetensi keahlian tidak valid.'],
                ]);
            }
            $majorId = $major->id;
        }

        $emailInput = ! empty($validated['email']) ? strtolower(trim($validated['email'])) : null;
        if ($emailInput) {
            $existingUser = User::where('email', $emailInput)->first();
            if ($existingUser) {
                if ($existingUser->role !== 'student') {
                    return $this->fail('Email tersebut sudah terdaftar untuk peran lain.', 422, [
                        'email' => ['Email ini sudah terdaftar sebagai akun staf/admin.'],
                    ]);
                }
                if ($existingUser->registration()->exists()) {
                    return $this->fail('Akun siswa dengan email ini sudah memiliki data PPDB.', 422, [
                        'email' => ['Email ini sudah memiliki data pendaftaran PPDB.'],
                    ]);
                }
            }
        }

        $submittedAt = ! empty($validated['submitted_at'])
            ? Carbon::parse($validated['submitted_at'])
            : now();

        $registration = DB::transaction(function () use ($validated, $schoolProfile, $majorId, $emailInput, $submittedAt, $request) {
            if ($emailInput) {
                $studentUser = User::where('email', $emailInput)->first();
                if (! $studentUser) {
                    $studentUser = User::create([
                        'name' => trim($validated['full_name']),
                        'email' => $emailInput,
                        'phone' => $validated['parent_phone'] ?? null,
                        'password' => Hash::make(Str::random(24)),
                        'role' => 'student',
                        'is_active' => false,
                    ]);
                }
            } else {
                $studentUser = User::create([
                    'name' => trim($validated['full_name']),
                    'email' => 'ppdb.manual.'.Str::lower(Str::random(10)).'@pendataan.bione.local',
                    'phone' => $validated['parent_phone'] ?? null,
                    'password' => Hash::make(Str::random(24)),
                    'role' => 'student',
                    'is_active' => false,
                ]);
            }

            $regNumber = $this->generateRegistrationNumber($submittedAt->format('Y'));

            $reg = Registration::create([
                'user_id' => $studentUser->id,
                'school_profile_id' => $schoolProfile->id,
                'major_id' => $majorId,
                'registration_number' => $regNumber,
                'full_name' => trim($validated['full_name']),
                'nisn' => $validated['nisn'] ?? null,
                'nik' => $validated['nik'] ?? null,
                'birth_place' => $validated['birth_place'] ?? null,
                'birth_date' => $validated['birth_date'] ?? null,
                'gender' => $validated['gender'] ?? null,
                'address' => $validated['address'] ?? null,
                'origin_school' => $validated['origin_school'] ?? null,
                'parent_name' => $validated['parent_name'] ?? null,
                'parent_phone' => $validated['parent_phone'] ?? null,
                'batch' => trim($validated['batch']),
                'status' => $validated['status'],
                'submitted_at' => $submittedAt,
            ]);

            RegistrationStatusHistory::create([
                'registration_id' => $reg->id,
                'changed_by' => $request->user()->id,
                'previous_status' => null,
                'new_status' => $validated['status'],
                'notes' => ! empty($validated['notes'])
                    ? trim($validated['notes'])
                    : 'Data pendaftaran ditambahkan secara manual melalui pusat pendataan PPDB.',
            ]);

            return $reg;
        });

        $registration->load(['schoolProfile:id,school_level,school_name', 'major:id,code,name', 'user:id,email,phone']);

        return $this->ok($registration, 'Data pendaftar PPDB berhasil ditambahkan secara manual.', 201);
    }

    public function export(Request $request): Response
    {
        $items = $this->buildFilteredQuery($request)->get();

        $headers = [
            'No',
            'No. Pendaftaran',
            'Tahun Ajaran / Gelombang',
            'Tanggal Daftar',
            'Nama Lengkap',
            'Jenjang',
            'Jurusan SMK',
            'NISN',
            'NIK',
            'JK',
            'Tempat Lahir',
            'Tanggal Lahir',
            'Sekolah Asal',
            'Alamat',
            'Nama Orang Tua / Wali',
            'No. WA Wali',
            'Email Akun',
            'Status Seleksi',
            'Jumlah Berkas',
        ];

        $rows = [];
        foreach ($items as $index => $reg) {
            $email = $reg->user?->email ?? '-';
            if (str_ends_with($email, '@pendataan.bione.local')) {
                $email = '-';
            }

            $rows[] = [
                $index + 1,
                $reg->registration_number ?: '-',
                $reg->batch ?: '-',
                $reg->submitted_at ? $reg->submitted_at->format('Y-m-d H:i') : '-',
                $reg->full_name ?: '-',
                $reg->schoolProfile?->school_level ?: '-',
                $reg->major ? "{$reg->major->code} - {$reg->major->name}" : '-',
                $reg->nisn ?: '-',
                $reg->nik ?: '-',
                $reg->gender ?: '-',
                $reg->birth_place ?: '-',
                $reg->birth_date ? $reg->birth_date->format('Y-m-d') : '-',
                $reg->origin_school ?: '-',
                $reg->address ?: '-',
                $reg->parent_name ?: '-',
                $reg->parent_phone ?: '-',
                $email,
                $reg->status ?: '-',
                (int) ($reg->documents_count ?? 0),
            ];
        }

        $binary = SimpleXlsxExporter::buildBinary('Data PPDB BI ONE', $headers, $rows);

        $suffixParts = ['Data-PPDB-BI-ONE'];
        $academicYear = trim((string) $request->string('academic_year'));
        $year = trim((string) $request->string('year'));
        if ($academicYear !== '' && strtoupper($academicYear) !== 'ALL') {
            $suffixParts[] = 'TA-'.str_replace('/', '-', $academicYear);
        } elseif ($year !== '' && strtoupper($year) !== 'ALL') {
            $suffixParts[] = $year;
        }
        $suffixParts[] = now()->format('Ymd-His');
        $filename = preg_replace('/[^A-Za-z0-9\-]/', '', implode('-', $suffixParts)).'.xlsx';

        return response($binary, 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            'Cache-Control' => 'no-store, no-cache, must-revalidate',
        ]);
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

    public function destroy(int $id): JsonResponse
    {
        $registration = Registration::with(['documents', 'user'])->findOrFail($id);

        foreach ($registration->documents as $doc) {
            if ($doc->file_path && Storage::disk('local')->exists($doc->file_path)) {
                Storage::disk('local')->delete($doc->file_path);
            }
        }
        Storage::disk('local')->deleteDirectory('private/ppdb/'.$registration->id);

        DB::transaction(function () use ($registration) {
            $linkedUser = $registration->user;
            $registration->delete();

            if (
                $linkedUser &&
                str_ends_with($linkedUser->email, '@pendataan.bione.local') &&
                ! $linkedUser->is_active
            ) {
                $linkedUser->delete();
            }
        });

        return $this->ok(null, 'Data pendaftaran PPDB berhasil dihapus.');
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

    private function buildFilteredQuery(Request $request): Builder
    {
        $query = Registration::with(['schoolProfile:id,school_level,school_name', 'major:id,code,name', 'user:id,email,phone'])
            ->withCount('documents')
            ->where('status', '!=', 'draft');

        if ($request->filled('level') && in_array(strtoupper((string) $request->string('level')), ['SMP', 'SMK'], true)) {
            $level = strtoupper((string) $request->string('level'));
            $query->whereHas('schoolProfile', fn ($q) => $q->where('school_level', $level));
        }

        $status = trim((string) $request->string('status'));
        if ($status !== '' && strtoupper($status) !== 'ALL') {
            $query->where('status', $status);
        }

        $academicYear = trim((string) $request->string('academic_year'));
        if ($academicYear !== '' && strtoupper($academicYear) !== 'ALL' && preg_match('/^(\d{4})\/(\d{4})$/', $academicYear, $m)) {
            $start = Carbon::createFromDate((int) $m[1], 7, 1)->startOfDay();
            $end = Carbon::createFromDate((int) $m[2], 6, 30)->endOfDay();

            $query->where(function ($q) use ($academicYear, $start, $end) {
                $q->where('batch', 'like', '%'.$academicYear.'%')
                    ->orWhere(function ($sub) use ($start, $end) {
                        $sub->whereBetween(DB::raw('COALESCE(submitted_at, created_at)'), [$start, $end])
                            ->where(function ($b) {
                                $b->whereNull('batch')
                                    ->orWhere('batch', 'not like', '%/%');
                            });
                    });
            });
        }

        $year = trim((string) $request->string('year'));
        if ($year !== '' && strtoupper($year) !== 'ALL' && preg_match('/^\d{4}$/', $year)) {
            $yearInt = (int) $year;
            $startYear = Carbon::createFromDate($yearInt, 1, 1)->startOfDay();
            $endYear = Carbon::createFromDate($yearInt, 12, 31)->endOfDay();
            $query->whereBetween(DB::raw('COALESCE(submitted_at, created_at)'), [$startYear, $endYear]);
        }

        if ($request->filled('search')) {
            $term = '%'.trim((string) $request->string('search')).'%';
            $query->where(function ($q) use ($term) {
                $q->where('full_name', 'like', $term)
                    ->orWhere('registration_number', 'like', $term)
                    ->orWhere('nisn', 'like', $term)
                    ->orWhere('origin_school', 'like', $term);
            });
        }

        $sort = strtolower(trim((string) $request->string('sort', 'newest')));
        match ($sort) {
            'oldest' => $query->orderByRaw('COALESCE(submitted_at, created_at) ASC')->orderBy('id', 'asc'),
            'name_asc' => $query->orderBy('full_name', 'asc')->orderBy('id', 'desc'),
            'name_desc' => $query->orderBy('full_name', 'desc')->orderBy('id', 'desc'),
            default => $query->orderByRaw('COALESCE(submitted_at, created_at) DESC')->orderBy('id', 'desc'),
        };

        return $query;
    }

    private function generateRegistrationNumber(string $year): string
    {
        $prefix = "PPDB-{$year}-";

        $last = Registration::where('registration_number', 'like', $prefix.'%')
            ->orderByDesc('registration_number')
            ->lockForUpdate()
            ->first();

        $nextSeq = $last ? ((int) substr($last->registration_number, -4)) + 1 : 1;

        return $prefix.str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);
    }
}
