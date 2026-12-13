import { useCallback } from 'react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/UI';

export function FacilitiesPage() {
  const fetchFacilities = useCallback(() => publicService.getFacilities(), []);
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchFacilities,
    'Gagal memuat data fasilitas.',
  );
  const items = data || [];

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Sarana &amp; Prasarana</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Fasilitas Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Fasilitas penunjang pembelajaran SMP dan praktik kejuruan SMK Bina Ikhwani Bogor.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && items.length === 0 ? <EmptyState title="Belum ada fasilitas dipublikasikan" /> : null}
        {!loading && !error && items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((f) => (
              <article key={f.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-sky-300 hover:shadow-sm">
                <img
                  src={storageUrl(f.image_path)}
                  alt={f.name}
                  width="480"
                  height="300"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-900">{f.category}</span>
                    <span className="text-xs font-medium text-slate-500">
                      {f.school_profile?.school_level || 'SMP & SMK'}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-900">{f.name}</h2>
                  <p className="mt-2 text-sm text-slate-600">{f.description}</p>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
