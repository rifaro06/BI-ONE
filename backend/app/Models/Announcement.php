<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Announcement extends Model
{
    protected $fillable = [
        'school_profile_id',
        'user_id',
        'title',
        'content',
        'target_audience',
        'announcement_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'announcement_date' => 'date',
        ];
    }

    public function schoolProfile(): BelongsTo
    {
        return $this->belongsTo(SchoolProfile::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
