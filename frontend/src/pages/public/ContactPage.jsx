import { useCallback } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { publicService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState } from '../../components/common/UI';

export function ContactPage() {
  const fetchProfiles = useCallback(() => publicService.getProfiles(), []);
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchProfiles,
    'Gagal memuat informasi kontak sekolah.',
  );
  const profiles = data || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Layanan Informasi</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Kontak Resmi SMP &amp; SMK Bina Ikhwani</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Hubungi pihak sekolah sesuai jenjang SMP atau SMK untuk informasi akademik dan PPDB.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error ? (
          <div className="grid gap-6 md:grid-cols-2">
            {profiles.map((p) => (
              <section key={p.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900">
                  Unit {p.school_level}
                </span>
                <h2 className="mt-3 text-xl font-bold text-slate-900">{p.school_name}</h2>
                <div className="mt-4 space-y-3 text-sm text-slate-700">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                    <span>{p.address || '-'} {p.postal_code ? `(${p.postal_code})` : ''}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                    <span>{p.phone || '-'}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                    <span>{p.email || '-'}</span>
                  </p>
                </div>
              </section>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
