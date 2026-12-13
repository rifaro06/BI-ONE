import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Briefcase, GraduationCap } from 'lucide-react';
import { publicService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/UI';

export function ProgramPage() {
  const fetchProgram = useCallback(
    () => Promise.all([publicService.getMajors(), publicService.getProfiles()]),
    [],
  );
  const { data, loading, error, reload: load } = useAsyncFetch(
    fetchProgram,
    'Gagal memuat program pendidikan.',
  );
  const majors = data?.[0] || [];
  const profiles = data?.[1] || [];

  const smp = profiles.find((p) => p.school_level === 'SMP');

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Program Pendidikan</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Program SMP &amp; Kompetensi Keahlian SMK</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Informasi pembelajaran reguler SMP dan pilihan kompetensi keahlian pada jenjang SMK Bina Ikhwani Bogor.
      </p>

      {loading ? <div className="mt-6"><LoadingState /></div> : null}
      {error ? <div className="mt-6"><ErrorState message={error} onRetry={load} /></div> : null}

      {!loading && !error ? (
        <div className="mt-8 space-y-10">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-emerald-800">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-bold text-slate-900">Program Pendidikan {smp?.school_name || 'SMP Bina Ikhwani'}</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {smp?.mission || 'Pembinaan akademik menengah pertama terpadu dengan penguatan karakter dan pembiasaan keislaman.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/daftar" className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99]">
                Daftar PPDB Jenjang SMP
              </Link>
              <Link to="/profil?jenjang=SMP" className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
                Lihat Profil SMP
              </Link>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-sky-700" aria-hidden="true" />
              <h2 className="text-xl font-bold text-slate-900">Kompetensi Keahlian SMK Bina Ikhwani</h2>
            </div>
            {majors.length === 0 ? (
              <div className="mt-4"><EmptyState title="Belum ada jurusan aktif" /></div>
            ) : (
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {majors.map((major) => (
                  <article key={major.id} className="rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-sky-300 hover:shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-900">
                        Kode: {major.code}
                      </span>
                      <Briefcase className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-slate-900">{major.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{major.description}</p>
                    {major.career_prospects ? (
                      <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">Prospek Lulusan: </span>
                        {major.career_prospects}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
