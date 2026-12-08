<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->foreignId('school_profile_id')->constrained('school_profiles')->restrictOnDelete();
            $table->foreignId('major_id')->nullable()->constrained('majors')->nullOnDelete();
            $table->string('registration_number', 30)->nullable()->unique();
            $table->string('full_name', 150);
            $table->char('nisn', 10)->nullable();
            $table->char('nik', 16)->nullable();
            $table->string('birth_place', 100)->nullable();
            $table->date('birth_date')->nullable();
            $table->enum('gender', ['L', 'P'])->nullable();
            $table->text('address')->nullable();
            $table->string('origin_school', 150)->nullable();
            $table->string('parent_name', 150)->nullable();
            $table->string('parent_phone', 25)->nullable();
            $table->string('batch', 60)->default('Gelombang I TA 2026/2027');
            $table->enum('status', [
                'draft',
                'Menunggu Verifikasi',
                'Perlu Perbaikan',
                'Sedang Diproses',
                'Diterima',
                'Ditolak',
            ])->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('registration_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_id')->constrained('registrations')->cascadeOnDelete();
            $table->enum('document_type', [
                'kk',
                'akta_kelahiran',
                'ijazah_skl',
                'rapor',
                'pas_foto',
                'sertifikat_prestasi',
            ]);
            $table->string('file_path', 255);
            $table->string('original_name', 255);
            $table->string('mime_type', 100);
            $table->unsignedInteger('file_size');
            $table->enum('verification_status', ['pending', 'verified', 'revision_needed'])->default('pending');
            $table->text('review_notes')->nullable();
            $table->timestamp('uploaded_at');
            $table->timestamps();

            $table->unique(['registration_id', 'document_type']);
        });

        Schema::create('registration_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_id')->constrained('registrations')->cascadeOnDelete();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('previous_status', 40)->nullable();
            $table->string('new_status', 40);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_status_histories');
        Schema::dropIfExists('registration_documents');
        Schema::dropIfExists('registrations');
    }
};
