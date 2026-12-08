<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolProfile extends Model
{
    protected $fillable = [
        'school_level',
        'school_name',
        'npsn',
        'accreditation',
        'principal_name',
        'welcome_message',
        'history',
        'vision',
        'mission',
        'address',
        'postal_code',
        'phone',
        'email',
        'verification_status',
    ];

    public function majors(): HasMany
    {
        return $this->hasMany(Major::class);
    }

    public function teachers(): HasMany
    {
        return $this->hasMany(Teacher::class);
    }

    public function facilities(): HasMany
    {
        return $this->hasMany(Facility::class);
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }
}
