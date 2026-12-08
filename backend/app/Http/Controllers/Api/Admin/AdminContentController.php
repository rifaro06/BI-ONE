<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Gallery;
use App\Models\NewsArticle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminContentController extends Controller
{
    public function newsIndex(): JsonResponse
    {
        return $this->ok(NewsArticle::with(['schoolProfile:id,school_level', 'author:id,name'])->latest('id')->get());
    }

    public function newsStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:80'],
            'excerpt' => ['nullable', 'string'],
            'content' => ['required', 'string'],
            'status' => ['required', 'in:draft,published'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $slug = $this->uniqueSlug(NewsArticle::class, $validated['title']);
        $thumb = $request->hasFile('thumbnail') ? $request->file('thumbnail')->store('news', 'public') : null;

        $article = NewsArticle::create([
            'school_profile_id' => $validated['school_profile_id'] ?? null,
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'excerpt' => $validated['excerpt'] ?? Str::limit(strip_tags($validated['content']), 160),
            'content' => $validated['content'],
            'thumbnail' => $thumb,
            'status' => $validated['status'],
            'published_at' => $validated['status'] === 'published' ? now() : null,
        ]);

        return $this->ok($article, 'Berita berhasil disimpan.', 201);
    }

    public function newsUpdate(Request $request, int $id): JsonResponse
    {
        $article = NewsArticle::findOrFail($id);

        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:80'],
            'excerpt' => ['nullable', 'string'],
            'content' => ['required', 'string'],
            'status' => ['required', 'in:draft,published'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('thumbnail')) {
            if ($article->thumbnail && Storage::disk('public')->exists($article->thumbnail) && ! str_starts_with($article->thumbnail, 'seed/')) {
                Storage::disk('public')->delete($article->thumbnail);
            }
            $article->thumbnail = $request->file('thumbnail')->store('news', 'public');
        }

        if ($article->title !== $validated['title']) {
            $article->slug = $this->uniqueSlug(NewsArticle::class, $validated['title'], $article->id);
        }

        $article->school_profile_id = $validated['school_profile_id'] ?? null;
        $article->title = $validated['title'];
        $article->category = $validated['category'];
        $article->excerpt = $validated['excerpt'] ?? Str::limit(strip_tags($validated['content']), 160);
        $article->content = $validated['content'];
        $article->status = $validated['status'];
        if ($validated['status'] === 'published' && ! $article->published_at) {
            $article->published_at = now();
        }
        $article->save();

        return $this->ok($article, 'Berita berhasil diperbarui.');
    }

    public function newsDestroy(int $id): JsonResponse
    {
        $article = NewsArticle::findOrFail($id);
        if ($article->thumbnail && Storage::disk('public')->exists($article->thumbnail) && ! str_starts_with($article->thumbnail, 'seed/')) {
            Storage::disk('public')->delete($article->thumbnail);
        }
        $article->delete();

        return $this->ok(null, 'Berita berhasil dihapus.');
    }

    public function announcementsIndex(): JsonResponse
    {
        return $this->ok(Announcement::with('schoolProfile:id,school_level')->latest('id')->get());
    }

    public function announcementsStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string'],
            'target_audience' => ['required', 'in:public,ppdb'],
            'announcement_date' => ['required', 'date'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $item = Announcement::create([
            ...$validated,
            'user_id' => $request->user()->id,
        ]);

        return $this->ok($item, 'Pengumuman berhasil disimpan.', 201);
    }

    public function announcementsUpdate(Request $request, int $id): JsonResponse
    {
        $item = Announcement::findOrFail($id);
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string'],
            'target_audience' => ['required', 'in:public,ppdb'],
            'announcement_date' => ['required', 'date'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $item->update($validated);

        return $this->ok($item, 'Pengumuman berhasil diperbarui.');
    }

    public function announcementsDestroy(int $id): JsonResponse
    {
        Announcement::findOrFail($id)->delete();

        return $this->ok(null, 'Pengumuman berhasil dihapus.');
    }

    public function activitiesIndex(): JsonResponse
    {
        return $this->ok(Activity::with('schoolProfile:id,school_level')->latest('activity_date')->get());
    }

    public function activitiesStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'category' => ['required', 'string', 'max:100'],
            'activity_date' => ['required', 'date'],
            'is_published' => ['boolean'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $validated['slug'] = $this->uniqueSlug(Activity::class, $validated['title']);
        if ($request->hasFile('cover_image')) {
            $validated['cover_image'] = $request->file('cover_image')->store('activities', 'public');
        }

        $activity = Activity::create($validated);

        return $this->ok($activity, 'Kegiatan berhasil ditambahkan.', 201);
    }

    public function activitiesUpdate(Request $request, int $id): JsonResponse
    {
        $activity = Activity::findOrFail($id);
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'category' => ['required', 'string', 'max:100'],
            'activity_date' => ['required', 'date'],
            'is_published' => ['boolean'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('cover_image')) {
            if ($activity->cover_image && Storage::disk('public')->exists($activity->cover_image)) {
                Storage::disk('public')->delete($activity->cover_image);
            }
            $validated['cover_image'] = $request->file('cover_image')->store('activities', 'public');
        }
        if ($activity->title !== $validated['title']) {
            $validated['slug'] = $this->uniqueSlug(Activity::class, $validated['title'], $activity->id);
        }

        $activity->update($validated);

        return $this->ok($activity, 'Kegiatan berhasil diperbarui.');
    }

    public function activitiesDestroy(int $id): JsonResponse
    {
        $activity = Activity::findOrFail($id);
        if ($activity->cover_image && Storage::disk('public')->exists($activity->cover_image)) {
            Storage::disk('public')->delete($activity->cover_image);
        }
        $activity->delete();

        return $this->ok(null, 'Kegiatan berhasil dihapus.');
    }

    public function galleriesIndex(): JsonResponse
    {
        return $this->ok(Gallery::with('activity:id,title,category')->latest('id')->get());
    }

    public function galleriesStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'activity_id' => ['nullable', 'exists:activities,id'],
            'title' => ['required', 'string', 'max:150'],
            'caption' => ['nullable', 'string', 'max:255'],
            'taken_at' => ['nullable', 'date'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $path = $request->file('image')->store('galleries', 'public');

        $gallery = Gallery::create([
            'activity_id' => $validated['activity_id'] ?? null,
            'title' => $validated['title'],
            'image_path' => $path,
            'caption' => $validated['caption'] ?? null,
            'taken_at' => $validated['taken_at'] ?? now()->toDateString(),
        ]);

        return $this->ok($gallery->load('activity:id,title,category'), 'Foto galeri berhasil diunggah.', 201);
    }

    public function galleriesDestroy(int $id): JsonResponse
    {
        $gallery = Gallery::findOrFail($id);
        if ($gallery->image_path && Storage::disk('public')->exists($gallery->image_path) && ! str_starts_with($gallery->image_path, 'seed/')) {
            Storage::disk('public')->delete($gallery->image_path);
        }
        $gallery->delete();

        return $this->ok(null, 'Foto galeri berhasil dihapus.');
    }

    public function eventsIndex(): JsonResponse
    {
        return $this->ok(Event::with('schoolProfile:id,school_level')->orderBy('start_date')->get());
    }

    public function eventsStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:150'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['required', 'in:upcoming,ongoing,completed,cancelled'],
        ]);

        $event = Event::create($validated);

        return $this->ok($event, 'Agenda berhasil ditambahkan.', 201);
    }

    public function eventsUpdate(Request $request, int $id): JsonResponse
    {
        $event = Event::findOrFail($id);
        $validated = $request->validate([
            'school_profile_id' => ['nullable', 'exists:school_profiles,id'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:150'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['required', 'in:upcoming,ongoing,completed,cancelled'],
        ]);

        $event->update($validated);

        return $this->ok($event, 'Agenda berhasil diperbarui.');
    }

    public function eventsDestroy(int $id): JsonResponse
    {
        Event::findOrFail($id)->delete();

        return $this->ok(null, 'Agenda berhasil dihapus.');
    }

    private function uniqueSlug(string $modelClass, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'item';
        $slug = $base;
        $counter = 1;

        while (
            $modelClass::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
