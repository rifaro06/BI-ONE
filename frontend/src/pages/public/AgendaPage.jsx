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
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Jadwal &amp; Kegiatan</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Agenda Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Jadwal kegiatan pembelajaran, pembinaan keislaman, dan agenda PPDB SMP &amp; SMK Bina Ikhwani Bogor.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && events.length === 0 ? <EmptyState title="Belum ada agenda" /> : null}
        {!loading && !error && events.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {events.map((ev) => {
              const dateObj = ev.start_date ? new Date(ev.start_date) : null;
              const validDate = dateObj && !Number.isNaN(dateObj.getTime());
              return (
                <article
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    {validDate ? (
                      <div className="hidden h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-900 sm:flex">
                        <span className="text-[11px] font-bold uppercase">
                          {new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(dateObj)}
                        </span>
                        <span className="text-lg font-extrabold leading-none">{dateObj.getDate()}</span>
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-semibold text-sky-800">
                          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {formatDateId(ev.start_date)}
                        </span>
                        {ev.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {ev.location}
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-1.5 text-lg font-bold text-slate-900">{ev.title}</h2>
                      {ev.description ? <p className="mt-1 text-sm leading-relaxed text-slate-600">{ev.description}</p> : null}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={ev.status} />
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
