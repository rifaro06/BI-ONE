import { useCallback } from 'react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { EmptyState, ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

export function ActivitiesPage() {
  const fetchActivities = useCallback(() => publicService.getActivities(), []);
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchActivities,
    'Gagal memuat kegiatan sekolah.',
  );
  const items = data?.data || [];

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Aktivitas Siswa</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Kegiatan Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Program pembinaan karakter, ekstrakurikuler, dan kegiatan pembelajaran SMP &amp; SMK Bina Ikhwani Bogor.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && items.length === 0 ? <EmptyState title="Belum ada kegiatan tercatat" /> : null}
        {!loading && !error && items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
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
