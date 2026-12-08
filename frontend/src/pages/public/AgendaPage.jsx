import { useCallback } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { publicService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { EmptyState, ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';

export function AgendaPage() {
  const fetchEvents = useCallback(() => publicService.getEvents(), []);
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchEvents,
    'Gagal memuat agenda sekolah.',
  );
  const events = data?.data || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Jadwal &amp; Event</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Agenda Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Jadwal kegiatan akademik, keislaman, dan agenda PPDB SMP &amp; SMK Bina Ikhwani Bogor.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && events.length === 0 ? <EmptyState title="Belum ada agenda" /> : null}
        {!loading && !error && events.length > 0 ? (
          <div className="space-y-4">
            {events.map((ev) => (
              <article key={ev.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-sky-800">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDateId(ev.start_date)}
                    </span>
                    {ev.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {ev.location}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{ev.title}</h2>
                  {ev.description ? <p className="mt-1 text-sm text-slate-600">{ev.description}</p> : null}
                </div>
                <StatusBadge status={ev.status} />
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
