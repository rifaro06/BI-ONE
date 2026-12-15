<?php

namespace App\Providers;

use App\Http\Controllers\Api\PublicContentController;
use App\Models\Activity;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Facility;
use App\Models\Gallery;
use App\Models\Major;
use App\Models\NewsArticle;
use App\Models\SchoolProfile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $clearHomeCache = static function (): void {
            Cache::store('file')->forget(PublicContentController::HOME_CACHE_KEY);
        };

        foreach ([
            SchoolProfile::class,
            Major::class,
            Facility::class,
            NewsArticle::class,
            Announcement::class,
            Event::class,
            Gallery::class,
            Activity::class,
        ] as $modelClass) {
            $modelClass::saved($clearHomeCache);
            $modelClass::deleted($clearHomeCache);
        }
    }
}
