<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Facility;
use App\Models\Gallery;
use App\Models\NewsArticle;
use App\Models\Registration;
use App\Models\RegistrationStatusHistory;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalRegistrations = Registration::where('status', '!=', 'draft')->count();
        $smpCount = Registration::where('status', '!=', 'draft')
            ->whereHas('schoolProfile', fn ($q) => $q->where('school_level', 'SMP'))
            ->count();
        $smkCount = Registration::where('status', '!=', 'draft')
            ->whereHas('schoolProfile', fn ($q) => $q->where('school_level', 'SMK'))
            ->count();

        $recentActivities = RegistrationStatusHistory::with([
            'registration:id,registration_number,full_name,school_profile_id',
            'registration.schoolProfile:id,school_level',
            'changedByUser:id,name,role',
        ])->latest('id')->take(8)->get();

        return $this->ok([
            'stats' => [
                'total_registrations' => $totalRegistrations,
                'smp_registrations' => $smpCount,
                'smk_registrations' => $smkCount,
                'pending_verification' => Registration::where('status', 'Menunggu Verifikasi')->count(),
                'revision_needed' => Registration::where('status', 'Perlu Perbaikan')->count(),
                'in_progress' => Registration::where('status', 'Sedang Diproses')->count(),
                'accepted' => Registration::where('status', 'Diterima')->count(),
                'rejected' => Registration::where('status', 'Ditolak')->count(),
                'teachers_count' => Teacher::count(),
                'news_count' => NewsArticle::count(),
                'announcements_count' => Announcement::count(),
                'events_count' => Event::count(),
                'facilities_count' => Facility::count(),
                'galleries_count' => Gallery::count(),
            ],
            'recent_activities' => $recentActivities,
        ]);
    }
}
