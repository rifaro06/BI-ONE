<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Facility;
use App\Models\Gallery;
use App\Models\Major;
use App\Models\NewsArticle;
use App\Models\SchoolProfile;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PublicContentController extends Controller
{
    public const HOME_CACHE_KEY = 'bione_public_home_v1';

    public function home(): JsonResponse
    {
        $payload = Cache::store('file')->remember(self::HOME_CACHE_KEY, 120, function () {
            $profiles = SchoolProfile::orderBy('school_level')->get();
            $majors = Major::where('is_active', true)->orderBy('id')->get();
            $latestNews = NewsArticle::with('schoolProfile:id,school_level')
                ->where('status', 'published')
                ->latest('published_at')
                ->take(4)
                ->get();
            $upcomingEvents = Event::with('schoolProfile:id,school_level')
                ->whereIn('status', ['upcoming', 'ongoing'])
                ->orderBy('start_date')
                ->take(4)
                ->get();
            $galleries = Gallery::with('activity:id,title,category')
                ->latest('id')
                ->take(6)
                ->get();
            $announcements = Announcement::with('schoolProfile:id,school_level')
                ->where('status', 'published')
                ->latest('announcement_date')
                ->take(3)
                ->get();
            $facilities = Facility::with('schoolProfile:id,school_level')
                ->where('is_published', true)
                ->take(6)
                ->get();

            return [
                'profiles' => $profiles,
                'majors' => $majors,
                'latest_news' => $latestNews,
                'upcoming_events' => $upcomingEvents,
                'galleries' => $galleries,
                'announcements' => $announcements,
                'facilities' => $facilities,
            ];
        });

        return $this->ok($payload);
    }

    public function profiles(Request $request): JsonResponse
    {
        $query = SchoolProfile::with(['majors' => fn ($q) => $q->where('is_active', true)]);
        if ($request->filled('level')) {
            $query->where('school_level', strtoupper($request->string('level')));
        }

        return $this->ok($query->orderBy('school_level')->get());
    }

    public function majors(): JsonResponse
    {
        $majors = Major::with('schoolProfile:id,school_level,school_name')
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        return $this->ok($majors);
    }

    public function teachers(Request $request): JsonResponse
    {
        $query = Teacher::with('schoolProfile:id,school_level')
            ->where('status', 'active');

        if ($request->filled('unit') && strtoupper($request->string('unit')) !== 'ALL') {
            $query->where('unit_scope', strtoupper($request->string('unit')));
        }

        if ($request->filled('search')) {
            $term = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', $term)
                    ->orWhere('subject', 'like', $term)
                    ->orWhere('position', 'like', $term);
            });
        }

        return $this->paginated($query->orderBy('id')->paginate(12));
    }

    public function facilities(Request $request): JsonResponse
    {
        $query = Facility::with('schoolProfile:id,school_level')
            ->where('is_published', true);

        if ($request->filled('level')) {
            $level = strtoupper($request->string('level'));
            $query->whereHas('schoolProfile', fn ($q) => $q->where('school_level', $level));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        return $this->ok($query->orderBy('id')->get());
    }

    public function activities(Request $request): JsonResponse
    {
        $query = Activity::with('schoolProfile:id,school_level')
            ->where('is_published', true);

        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        return $this->paginated($query->latest('activity_date')->paginate(24));
    }

    public function galleries(Request $request): JsonResponse
    {
        $query = Gallery::with('activity:id,title,category');

        if ($request->filled('activity_id')) {
            $query->where('activity_id', $request->integer('activity_id'));
        }

        if ($request->filled('category')) {
            $category = $request->string('category');
            $query->whereHas('activity', fn ($q) => $q->where('category', $category));
        }

        return $this->paginated($query->latest('id')->paginate(36));
    }

    public function events(Request $request): JsonResponse
    {
        $query = Event::with('schoolProfile:id,school_level');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return $this->paginated($query->orderBy('start_date')->paginate(10));
    }

    public function news(Request $request): JsonResponse
    {
        $query = NewsArticle::with(['schoolProfile:id,school_level', 'author:id,name'])
            ->where('status', 'published');

        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        if ($request->filled('search')) {
            $term = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                    ->orWhere('excerpt', 'like', $term);
            });
        }

        return $this->paginated($query->latest('published_at')->paginate(9));
    }

    public function newsShow(string $slug): JsonResponse
    {
        $article = NewsArticle::with(['schoolProfile:id,school_level', 'author:id,name'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        $related = NewsArticle::where('status', 'published')
            ->where('id', '!=', $article->id)
            ->latest('published_at')
            ->take(3)
            ->get();

        return $this->ok([
            'article' => $article,
            'related' => $related,
        ]);
    }

    public function announcements(Request $request): JsonResponse
    {
        $query = Announcement::with('schoolProfile:id,school_level')
            ->where('status', 'published');

        if ($request->filled('audience')) {
            $query->where('target_audience', $request->string('audience'));
        }

        return $this->paginated($query->latest('announcement_date')->paginate(10));
    }
}
