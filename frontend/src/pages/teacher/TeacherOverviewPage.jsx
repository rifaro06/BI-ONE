import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, User, Users } from 'lucide-react';
import { teacherService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';

export function TeacherOverviewPage() {
  const { data, loading, error, reload: load } = useAsyncFetch(
    teacherService.getDashboard,
    'Gagal memuat ringkasan dashboard dewan guru.',
  );

  if (loading) return <LoadingState message="Memuat dashboard dewan guru..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const stats = data?.stats || {};
  const teacher = data?.teacher;
  const recentRegistrations = data?.recent_registrations || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Dewan Guru BI ONE</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau data pendaftar PPDB dan kelola informasi profil guru Anda.
          </p>
        </div>
        {teacher ? <StatusBadge status={teacher.status || 'active'} /> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pendaftar PPDB</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{stats.total_registrations ?? 0}</p>
          <p className="mt-1 text-xs text-slate-600">
            SMP: {stats.smp_registrations ?? 0} &bull; SMK: {stats.smk_registrations ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <p className="text-xs font-semibold text-amber-900">Menunggu Verifikasi</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-900">{stats.pending_verification ?? 0}</p>
          <p className="mt-1 text-xs text-amber-800">Perlu pemeriksaan berkas</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
          <p className="text-xs font-semibold text-sky-900">Dalam Proses / Revisi</p>
          <p className="mt-2 text-3xl font-extrabold text-sky-900">
            {(stats.in_progress ?? 0) + (stats.revision_needed ?? 0)}
          </p>
          <p className="mt-1 text-xs text-sky-800">
            Diproses: {stats.in_progress ?? 0} &bull; Revisi: {stats.revision_needed ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <p className="text-xs font-semibold text-emerald-900">Diterima</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-900">{stats.accepted ?? 0}</p>
          <p className="mt-1 text-xs text-emerald-800">Calon peserta didik lolos seleksi</p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Users className="h-5 w-5 text-sky-700" aria-hidden="true" />
              Pendaftar PPDB Terbaru
            </h2>
            <Link to="/guru/ppdb" className="text-xs font-semibold text-sky-700 hover:underline">
              Kelola Semua PPDB
            </Link>
          </div>
          {recentRegistrations.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">Belum ada pendaftar PPDB yang masuk.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentRegistrations.map((reg) => (
                <Link
                  key={reg.id}
                  to={`/guru/ppdb/${reg.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{reg.full_name}</p>
                    <p className="text-xs text-slate-500">
                      {reg.registration_number} &bull; {reg.school_profile?.school_level || '-'}
                      {reg.major ? ` (${reg.major.code})` : ''} &bull;{' '}
                      {formatDateId(reg.submitted_at || reg.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={reg.status} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Aksi Cepat Dewan Guru</h2>
            <p className="mt-1 text-xs text-slate-600">
              Akses cepat pengelolaan data PPDB dan pembaruan profil pendidik Anda.
            </p>
          </div>
          <div className="space-y-2.5">
            <Link to="/guru/ppdb" className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-sky-400 hover:bg-sky-50">
              <span className="flex items-center gap-2.5">
                <ClipboardList className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                Pusat Data, Filter &amp; Ekspor PPDB
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/guru/profil" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5">
                <User className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                Perbarui Profil Guru Saya
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
          </div>

          {teacher ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <p className="font-bold text-slate-900">{teacher.name}</p>
              <p className="mt-0.5 text-slate-600">
                {teacher.position || 'Dewan Guru'} &bull; Unit {teacher.unit_scope || 'UMUM'}
              </p>
              {teacher.subject ? (
                <p className="mt-1 text-slate-600">Bidang Ajar: {teacher.subject}</p>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
