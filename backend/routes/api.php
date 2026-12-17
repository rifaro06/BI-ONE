<?php

use App\Http\Controllers\Api\Admin\AdminContentController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminPpdbController;
use App\Http\Controllers\Api\Admin\AdminSchoolController;
use App\Http\Controllers\Api\Admin\AdminSettingsController;
use App\Http\Controllers\Api\Admin\AdminTeacherController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PpdbStudentController;
use App\Http\Controllers\Api\PublicContentController;
use App\Http\Controllers\Api\TeacherProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json([
        'success' => true,
        'message' => 'BI ONE API aktif.',
        'timestamp' => now()->toIso8601String(),
    ]));

    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::get('/me', [AuthController::class, 'me']);
            Route::put('/me', [AuthController::class, 'updateMe']);
        });
    });

    Route::prefix('public')->group(function () {
        Route::get('/home', [PublicContentController::class, 'home']);
        Route::get('/profiles', [PublicContentController::class, 'profiles']);
        Route::get('/majors', [PublicContentController::class, 'majors']);
        Route::get('/teachers', [PublicContentController::class, 'teachers']);
        Route::get('/facilities', [PublicContentController::class, 'facilities']);
        Route::get('/activities', [PublicContentController::class, 'activities']);
        Route::get('/galleries', [PublicContentController::class, 'galleries']);
        Route::get('/events', [PublicContentController::class, 'events']);
        Route::get('/news', [PublicContentController::class, 'news']);
        Route::get('/news/{slug}', [PublicContentController::class, 'newsShow']);
        Route::get('/announcements', [PublicContentController::class, 'announcements']);
    });

    Route::prefix('ppdb')
        ->middleware(['auth:sanctum', 'role:student'])
        ->group(function () {
            Route::get('/my-registration', [PpdbStudentController::class, 'myRegistration']);
            Route::post('/my-registration', [PpdbStudentController::class, 'saveRegistration']);
            Route::post('/documents', [PpdbStudentController::class, 'uploadDocument']);
            Route::get('/documents/{documentId}/file', [PpdbStudentController::class, 'downloadDocument']);
            Route::get('/summary', [PpdbStudentController::class, 'summary']);
        });

    Route::prefix('teacher')
        ->middleware(['auth:sanctum', 'role:teacher'])
        ->group(function () {
            Route::get('/dashboard', [TeacherProfileController::class, 'dashboard']);
            Route::get('/profile', [TeacherProfileController::class, 'show']);
            Route::post('/profile', [TeacherProfileController::class, 'update']);
            Route::put('/profile', [TeacherProfileController::class, 'update']);
        });

    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'role:admin'])
        ->group(function () {
            Route::get('/dashboard', [AdminDashboardController::class, 'index']);

            Route::get('/teachers', [AdminTeacherController::class, 'index']);
            Route::post('/teachers', [AdminTeacherController::class, 'store']);
            Route::put('/teachers/{id}', [AdminTeacherController::class, 'update']);
            Route::delete('/teachers/{id}', [AdminTeacherController::class, 'destroy']);

            Route::get('/settings', [AdminSettingsController::class, 'index']);
            Route::put('/settings/whatsapp', [AdminSettingsController::class, 'updateWhatsapp']);
            Route::post('/settings/admins', [AdminSettingsController::class, 'storeAdmin']);
            Route::patch('/settings/admins/{id}', [AdminSettingsController::class, 'updateAdmin']);
            Route::delete('/settings/admins/{id}', [AdminSettingsController::class, 'destroyAdmin']);

            Route::get('/school-profiles', [AdminSchoolController::class, 'profiles']);
            Route::put('/school-profiles/{id}', [AdminSchoolController::class, 'updateProfile']);

            Route::get('/majors', [AdminSchoolController::class, 'majors']);
            Route::post('/majors', [AdminSchoolController::class, 'storeMajor']);
            Route::put('/majors/{id}', [AdminSchoolController::class, 'updateMajor']);
            Route::delete('/majors/{id}', [AdminSchoolController::class, 'destroyMajor']);

            Route::get('/facilities', [AdminSchoolController::class, 'facilities']);
            Route::post('/facilities', [AdminSchoolController::class, 'storeFacility']);
            Route::put('/facilities/{id}', [AdminSchoolController::class, 'updateFacility']);
            Route::delete('/facilities/{id}', [AdminSchoolController::class, 'destroyFacility']);

            Route::get('/news', [AdminContentController::class, 'newsIndex']);
            Route::post('/news', [AdminContentController::class, 'newsStore']);
            Route::put('/news/{id}', [AdminContentController::class, 'newsUpdate']);
            Route::delete('/news/{id}', [AdminContentController::class, 'newsDestroy']);

            Route::get('/announcements', [AdminContentController::class, 'announcementsIndex']);
            Route::post('/announcements', [AdminContentController::class, 'announcementsStore']);
            Route::put('/announcements/{id}', [AdminContentController::class, 'announcementsUpdate']);
            Route::delete('/announcements/{id}', [AdminContentController::class, 'announcementsDestroy']);

            Route::get('/activities', [AdminContentController::class, 'activitiesIndex']);
            Route::post('/activities', [AdminContentController::class, 'activitiesStore']);
            Route::put('/activities/{id}', [AdminContentController::class, 'activitiesUpdate']);
            Route::delete('/activities/{id}', [AdminContentController::class, 'activitiesDestroy']);

            Route::get('/galleries', [AdminContentController::class, 'galleriesIndex']);
            Route::post('/galleries', [AdminContentController::class, 'galleriesStore']);
            Route::put('/galleries/{id}', [AdminContentController::class, 'galleriesUpdate']);
            Route::delete('/galleries/{id}', [AdminContentController::class, 'galleriesDestroy']);

            Route::get('/events', [AdminContentController::class, 'eventsIndex']);
            Route::post('/events', [AdminContentController::class, 'eventsStore']);
            Route::put('/events/{id}', [AdminContentController::class, 'eventsUpdate']);
            Route::delete('/events/{id}', [AdminContentController::class, 'eventsDestroy']);
        });

    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'role:admin,teacher'])
        ->group(function () {
            Route::get('/ppdb/options', [AdminPpdbController::class, 'options']);
            Route::get('/ppdb/registrations', [AdminPpdbController::class, 'index']);
            Route::post('/ppdb/registrations', [AdminPpdbController::class, 'storeManual']);
            Route::get('/ppdb/registrations/export', [AdminPpdbController::class, 'export']);
            Route::get('/ppdb/registrations/{id}', [AdminPpdbController::class, 'show']);
            Route::delete('/ppdb/registrations/{id}', [AdminPpdbController::class, 'destroy']);
            Route::get('/ppdb/documents/{documentId}/file', [AdminPpdbController::class, 'file']);
            Route::patch('/ppdb/documents/{documentId}/verify', [AdminPpdbController::class, 'verifyDocument']);
            Route::patch('/ppdb/registrations/{id}/status', [AdminPpdbController::class, 'updateStatus']);
        });
});
