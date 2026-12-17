import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { publicService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState } from '../../components/common/UI';

export function ProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLevel = searchParams.get('jenjang') === 'SMK' ? 'SMK' : 'SMP';
  const [level, setLevel] = useState(initialLevel);
  const fetchProfiles = useCallback(() => publicService.getProfiles(), []);
  const { data: profilesData, loading, error, reload: load } = useAsyncFetch(
    fetchProfiles,
    'Gagal memuat profil sekolah.',
  );
  const profiles = profilesData || [];

  const handleSelect = (next) => {
    setLevel(next);
    setSearchParams({ jenjang: next });
  };

  const active = profiles.find((p) => p.school_level === level) || profiles[0];

  return (
    <div className="bione-container py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Profil Institusi</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">SMP &amp; SMK Bina Ikhwani Bogor</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Pilih jenjang untuk melihat identitas sekolah, visi, misi, sejarah, dan sambutan pimpinan secara terpisah.
          </p>
        </div>

        <div className="inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 sm:w-auto" role="tablist" aria-label="Pilih jenjang sekolah">
          {['SMP', 'SMK'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={level === lvl}
              onClick={() => handleSelect(lvl)}
              className={`min-h-11 flex-1 rounded-lg px-5 py-2 text-sm font-semibold transition-all sm:flex-none ${
                level === lvl ? 'bg-sky-700 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Jenjang {lvl}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="mt-6"><LoadingState /></div> : null}
      {error ? <div className="mt-6"><ErrorState message={error} onRetry={load} /></div> : null}

      {!loading && !error && active ? (
        <div className="mt-8 space-y-6">
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Identitas Sekolah: {active.school_name}</h2>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-2">
                    <dt className="font-medium text-slate-500">Jenjang</dt>
                    <dd className="font-semibold text-slate-900 sm:col-span-2">{active.school_level}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-2">
                    <dt className="font-medium text-slate-500">NPSN</dt>
                    <dd className="font-semibold text-slate-900 sm:col-span-2">{active.npsn || '-'}</dd>
                  </div>
                  {active.accreditation ? (
                    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-2">
                      <dt className="font-medium text-slate-500">Akreditasi</dt>
                      <dd className="text-slate-800 sm:col-span-2">{active.accreditation}</dd>
                    </div>
                  ) : null}
                  {active.principal_name ? (
                    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-2">
                      <dt className="font-medium text-slate-500">Kepala Sekolah</dt>
                      <dd className="text-slate-800 sm:col-span-2">{active.principal_name}</dd>
                    </div>
                  ) : null}
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-2">
                    <dt className="font-medium text-slate-500">Alamat</dt>
                    <dd className="break-words text-slate-800 sm:col-span-2">
                      {active.address || '-'}{active.postal_code ? ` (${active.postal_code})` : ''}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-2">
                    <dt className="font-medium text-slate-500">Kontak Resmi</dt>
                    <dd className="break-words text-slate-800 sm:col-span-2">
                      {active.phone || '-'} • {active.email || '-'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                <Link to="/program" className="inline-flex min-h-10 items-center rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-800 active:scale-[0.99]">
                  Program &amp; Jurusan
                </Link>
                <Link to="/fasilitas" className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.99]">
                  Fasilitas Sekolah
                </Link>
                <Link to="/kontak" className="inline-flex min-h-10 items-center rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100">
                  Lokasi &amp; Kontak
                </Link>
              </div>
            </div>

            <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
              <div className="flex items-center justify-center border-b border-slate-100 bg-slate-50 px-4 py-4">
                <img
                  src="/images/sambutan.png"
                  alt="Sambutan Pimpinan Bina Ikhwani"
                  width="401"
                  height="498"
                  className="h-72 w-auto max-w-full rounded-xl object-contain shadow-sm sm:h-80"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Sambutan Pimpinan</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{active.welcome_message || 'Informasi sambutan sedang disiapkan.'}</p>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                  Yayasan Pendidikan Bina Ikhwani Bogor
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-6">
              <h2 className="text-lg font-bold text-slate-900">Visi {active.school_level}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-800">{active.vision || '-'}</p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
              <h2 className="text-lg font-bold text-slate-900">Misi {active.school_level}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-800">
                {(active.mission || '').split('\n').filter(Boolean).map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 md:col-span-2 lg:col-span-1">
              <h2 className="text-lg font-bold text-slate-900">Sejarah Singkat</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{active.history || '-'}</p>
              <div className="mt-4">
                <Link to="/ppdb" className="text-xs font-semibold text-sky-700 hover:underline">
                  Lihat Informasi PPDB {active.school_level}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
