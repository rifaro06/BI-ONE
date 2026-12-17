import { useCallback, useEffect, useState } from 'react';
import { Search, User, X } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/UI';

export function TeachersPage() {
  const [unit, setUnit] = useState('ALL');
  const [search, setSearch] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicService.getTeachers({ unit, search, page });
      setTeachers(res.data || []);
      setMeta(res.meta || null);
    } catch {
      setError('Gagal memuat direktori guru.');
    } finally {
      setLoading(false);
    }
  }, [unit, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Tenaga Pendidik</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Dewan Guru &amp; Staf</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Direktori pendidik dan tenaga kependidikan SMP serta SMK Bina Ikhwani Bogor.
      </p>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          {
            src: 'foto/yudisium-kelulusan.jpg',
            title: 'Dewan Guru & Pimpinan Yudisium Bina Ikhwani',
            desc: 'Kebersamaan pimpinan sekolah dan dewan guru pada kegiatan Yudisium & Tasyakur Kelulusan.',
          },
          {
            src: 'foto/dewan-guru-bersama.jpg',
            title: 'Keluarga Besar Dewan Guru Bina Ikhwani',
            desc: 'Foto bersama tenaga pendidik SMP dan SMK Bina Ikhwani Bogor.',
          },
          {
            src: 'foto/peringatan-hari-guru.jpg',
            title: 'Apresiasi Dewan Guru pada Hari Guru',
            desc: 'Momen penghargaan bagi dewan guru SMP dan SMK Bina Ikhwani Bogor.',
          },
        ].map((doc) => (
          <button
            key={doc.src}
            type="button"
            onClick={() => setPreviewPhoto(doc)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all hover:border-sky-300 hover:shadow-sm"
          >
            <div className="bg-slate-100">
              <img
                src={storageUrl(doc.src)}
                alt={doc.title}
                className="aspect-[16/9] w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="p-4">
              <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">{doc.title}</p>
              <p className="mt-1 text-xs text-slate-600">{doc.desc}</p>
            </div>
          </button>
        ))}
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'Semua Unit' },
            { id: 'SMP', label: 'Guru SMP' },
            { id: 'SMK', label: 'Guru SMK' },
            { id: 'UMUM', label: 'Lintas Unit' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setUnit(tab.id); setPage(1); }}
              className={`min-h-10 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                unit === tab.id ? 'bg-sky-700 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari nama atau mata pelajaran..."
            aria-label="Cari guru"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 transition-colors focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>

      <div className="mt-6">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && teachers.length === 0 ? (
          <EmptyState
            title="Direktori dewan guru sedang diperbarui"
            description={
              search || unit !== 'ALL'
                ? 'Tidak ada data guru yang sesuai dengan filter atau pencarian Anda.'
                : 'Daftar resmi tenaga pendidik SMP dan SMK Bina Ikhwani Bogor akan ditampilkan setelah pembaruan data oleh administrator sekolah.'
            }
          />
        ) : null}

        {!loading && !error && teachers.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teachers.map((t) => (
              <article key={t.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start gap-4">
                  {t.photo ? (
                    <img
                      src={storageUrl(t.photo)}
                      alt={t.name}
                      className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-800">
                      <User className="h-7 w-7" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="inline-block rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-900">
                      Unit {t.unit_scope}
                    </span>
                    <h2 className="mt-1 break-words text-base font-bold text-slate-900">{t.name}</h2>
                    <p className="text-xs font-medium text-emerald-800">{t.position}</p>
                    {t.subject ? <p className="mt-1 text-xs text-slate-600">Bidang: {t.subject}</p> : null}
                  </div>
                </div>
                {t.bio ? <p className="mt-3 text-xs leading-relaxed text-slate-600">{t.bio}</p> : null}
              </article>
            ))}
          </div>
        ) : null}

        {meta && meta.last_page > 1 ? (
          <div className="mt-6 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <span className="text-xs font-medium text-slate-600">
              Halaman {meta.current_page} dari {meta.last_page}
            </span>
            <button
              type="button"
              disabled={page >= meta.last_page}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50"
            >
              Berikutnya
            </button>
          </div>
        ) : null}
      </div>

      {previewPhoto ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-photo-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPhoto(null);
          }}
        >
          <div className="animate-panel-in w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
              <p id="teacher-photo-title" className="truncate font-bold text-slate-900">{previewPhoto.title}</p>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Tutup pratinjau"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-slate-100">
              <img src={storageUrl(previewPhoto.src)} alt={previewPhoto.title} className="max-h-[75vh] w-full object-contain" />
            </div>
            <p className="p-4 text-sm text-slate-700">{previewPhoto.desc}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
