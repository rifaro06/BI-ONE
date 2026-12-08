<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Registration extends Model
{
    protected $fillable = [
        'user_id',
        'school_profile_id',
        'major_id',
        'registration_number',
        'full_name',
        'nisn',
        'nik',
        'birth_place',
        'birth_date',
        'gender',
        'address',
        'origin_school',
        'parent_name',
        'parent_phone',
        'batch',
        'status',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'submitted_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function schoolProfile(): BelongsTo
    {
        return $this->belongsTo(SchoolProfile::class);
    }

    public function major(): BelongsTo
    {
        return $this->belongsTo(Major::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(RegistrationDocument::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(RegistrationStatusHistory::class)->latest('id');
    }
}
