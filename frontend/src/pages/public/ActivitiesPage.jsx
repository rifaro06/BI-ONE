import { useCallback, useMemo, useState } from 'react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { EmptyState, ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

export function ActivitiesPage() {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const fetchActivities = useCallback(() => publicService.getActivities(), []);
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchActivities,
    'Gagal memuat kegiatan sekolah.',
  );
  const items = useMemo(() => data?.data || [], [data]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map((item) => item.category).filter(Boolean)));
    return ['Semua', ...cats];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'Semua') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Aktivitas Siswa</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Kegiatan Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Program pembinaan karakter, ekstrakurikuler, praktik kejuruan SMK, dan kegiatan akademik SMP &amp; SMK Bina Ikhwani Bogor.
      </p>

      {!loading && !error && categories.length > 1 ? (
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori kegiatan">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-10 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && filteredItems.length === 0 ? <EmptyState title="Belum ada kegiatan pada kategori ini" /> : null}
        {!loading && !error && filteredItems.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((a) => (
              <article key={a.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-sky-300 hover:shadow-sm">
                <img
                  src={storageUrl(a.cover_image)}
                  alt={a.title}
                  width="480"
                  height="300"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-900">{a.category}</span>
                    <span className="text-slate-500">{formatDateId(a.activity_date)}</span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-bold text-slate-900">{a.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{a.description}</p>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
