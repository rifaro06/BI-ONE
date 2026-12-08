<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_profiles', function (Blueprint $table) {
            $table->id();
            $table->enum('school_level', ['SMP', 'SMK'])->unique();
            $table->string('school_name', 150);
            $table->string('npsn', 20)->nullable();
            $table->string('accreditation', 50)->nullable();
            $table->string('principal_name', 150)->nullable();
            $table->text('welcome_message')->nullable();
            $table->text('history')->nullable();
            $table->text('vision')->nullable();
            $table->text('mission')->nullable();
            $table->text('address')->nullable();
            $table->string('postal_code', 10)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email', 150)->nullable();
            $table->enum('verification_status', ['verified', 'needs_confirmation'])->default('needs_confirmation');
            $table->timestamps();
        });

        Schema::create('majors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_profile_id')->constrained('school_profiles')->cascadeOnDelete();
            $table->string('code', 20)->unique();
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->text('career_prospects')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('teachers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained('users')->nullOnDelete();
            $table->foreignId('school_profile_id')->nullable()->constrained('school_profiles')->nullOnDelete();
            $table->enum('unit_scope', ['SMP', 'SMK', 'UMUM'])->default('UMUM');
            $table->string('name', 150);
            $table->string('nip', 40)->nullable();
            $table->string('subject', 120)->nullable();
            $table->string('position', 120);
            $table->string('education', 150)->nullable();
            $table->text('bio')->nullable();
            $table->string('contact_email', 150)->nullable();
            $table->string('photo', 255)->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamps();
        });

        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_profile_id')->nullable()->constrained('school_profiles')->nullOnDelete();
            $table->string('name', 150);
            $table->string('category', 80);
            $table->text('description')->nullable();
            $table->string('image_path', 255)->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('teachers');
        Schema::dropIfExists('majors');
        Schema::dropIfExists('school_profiles');
    }
};
