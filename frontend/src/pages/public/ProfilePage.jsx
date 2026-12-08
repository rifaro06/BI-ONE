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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Profil Institusi</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">SMP &amp; SMK Bina Ikhwani Bogor</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Pilih jenjang untuk melihat identitas sekolah, visi, misi, sejarah, dan sambutan pimpinan secara terpisah.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1" role="tablist" aria-label="Pilih jenjang sekolah">
          {['SMP', 'SMK'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={level === lvl}
              onClick={() => handleSelect(lvl)}
              className={`min-h-10 rounded-lg px-5 py-2 text-sm font-semibold transition ${
                level === lvl ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-slate-100'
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
        <div className="mt-8 space-y-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="text-xl font-bold text-slate-900">Identitas Sekolah — {active.school_name}</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <div className="grid grid-cols-3 gap-2 py-3">
                  <dt className="font-medium text-slate-500">Jenjang</dt>
                  <dd className="col-span-2 font-semibold text-slate-900">{active.school_level}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-3">
                  <dt className="font-medium text-slate-500">NPSN</dt>
                  <dd className="col-span-2 font-semibold text-slate-900">{active.npsn || '-'}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-3">
                  <dt className="font-medium text-slate-500">Akreditasi</dt>
                  <dd className="col-span-2 text-slate-800">{active.accreditation || '-'}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-3">
                  <dt className="font-medium text-slate-500">Kepala Sekolah</dt>
                  <dd className="col-span-2 text-slate-800">{active.principal_name || '-'}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-3">
                  <dt className="font-medium text-slate-500">Alamat</dt>
                  <dd className="col-span-2 text-slate-800">{active.address || '-'}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-3">
                  <dt className="font-medium text-slate-500">Kontak Resmi</dt>
                  <dd className="col-span-2 text-slate-800">
                    {active.phone || '-'} • {active.email || '-'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
              <img src="/images/sambutan.png" alt="Sambutan Pimpinan Bina Ikhwani" className="h-56 w-full object-cover" />
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Sambutan Pimpinan</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{active.welcome_message || 'Informasi sambutan sedang disiapkan.'}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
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
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Sejarah Singkat</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{active.history || '-'}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/program" className="rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800">
                Lihat Program &amp; Jurusan
              </Link>
              <Link to="/fasilitas" className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Lihat Fasilitas Kampus
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
