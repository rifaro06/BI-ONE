import { useCallback, useState } from 'react';
import { ExternalLink, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { publicService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState } from '../../components/common/UI';

const DEFAULT_MAP_QUERY =
  'SMP SMK Bina Ikhwani Bogor, Jl. Cibeureum Petir, Kp. Cereme RT 01/RW 03, Sinarsari, Kec. Dramaga, Kab. Bogor 16680';

export function ContactPage() {
  const fetchProfiles = useCallback(() => publicService.getProfiles(), []);
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchProfiles,
    'Gagal memuat informasi kontak sekolah.',
  );
  const profiles = data || [];
  const [selectedUnitId, setSelectedUnitId] = useState(null);

  const activeProfile =
    profiles.find((p) => p.id === selectedUnitId) || profiles[0] || null;

  const mapQuery = activeProfile?.address
    ? `${activeProfile.school_name}, ${activeProfile.address}${activeProfile.postal_code ? ` ${activeProfile.postal_code}` : ''}`
    : DEFAULT_MAP_QUERY;

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const googleDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;
  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Layanan Informasi</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Kontak Resmi SMP &amp; SMK Bina Ikhwani</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Hubungi pihak sekolah sesuai jenjang SMP atau SMK untuk informasi sekolah dan layanan PPDB.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error ? (
          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              {profiles.map((p) => (
                <section key={p.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900">
                      Unit {p.school_level}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedUnitId(p.id)}
                      className={`min-h-9 rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                        activeProfile?.id === p.id
                          ? 'bg-sky-700 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Tampilkan di Peta
                    </button>
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-slate-900">{p.school_name}</h2>
                  <div className="mt-4 space-y-3 text-sm text-slate-700">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                      <span className="break-words">{p.address || '-'} {p.postal_code ? `(${p.postal_code})` : ''}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                      {p.phone ? (
                        <a href={`tel:${p.phone.replace(/[^+\d]/g, '')}`} className="font-medium text-slate-800 hover:text-emerald-800 hover:underline">
                          {p.phone}
                        </a>
                      ) : (
                        <span>-</span>
                      )}
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                      {p.email ? (
                        <a href={`mailto:${p.email}`} className="break-all font-medium text-sky-800 hover:underline">
                          {p.email}
                        </a>
                      ) : (
                        <span>-</span>
                      )}
                    </p>
                  </div>
                </section>
              ))}
            </div>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Lokasi Sekolah</p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    Peta Lokasi {activeProfile?.school_name || 'SMP & SMK Bina Ikhwani Bogor'}
                  </h2>
                  <p className="mt-1 break-words text-xs text-slate-600 sm:text-sm">
                    {activeProfile?.address || DEFAULT_MAP_QUERY}
                    {activeProfile?.postal_code ? ` (${activeProfile.postal_code})` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <a
                    href={googleDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99]"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    Petunjuk Arah
                  </a>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.99]"
                  >
                    <span>Buka Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="bg-slate-100">
                <iframe
                  title={`Peta Lokasi ${activeProfile?.school_name || 'SMP dan SMK Bina Ikhwani Bogor'}`}
                  src={embedMapUrl}
                  width="100%"
                  height="420"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-[300px] w-full border-0 sm:h-[400px] lg:h-[440px]"
                  allowFullScreen
                />
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
