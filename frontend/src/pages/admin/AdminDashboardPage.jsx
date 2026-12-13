import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, FileCheck, Newspaper, Users } from 'lucide-react';
import { adminService } from '../../services/api';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';

export function AdminDashboardPage() {
  const { data, loading, error, reload: load } = useAsyncFetch(
    adminService.getDashboard,
    'Gagal memuat ringkasan dashboard administrator.',
  );

  if (loading) return <LoadingState message="Memuat dashboard admin..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const stats = data?.stats || {};
  const recent = data?.recent_activities || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Administrator BI ONE</h1>
        <p className="mt-1 text-sm text-slate-600">Ringkasan pendaftaran PPDB SMP/SMK dan pengelolaan konten sekolah.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pendaftar Terkirim</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{stats.total_registrations ?? 0}</p>
          <p className="mt-1 text-xs text-slate-600">SMP: {stats.smp_registrations ?? 0} • SMK: {stats.smk_registrations ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <p className="text-xs font-semibold text-amber-900">Menunggu Verifikasi</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-900">{stats.pending_verification ?? 0}</p>
          <p className="mt-1 text-xs text-amber-800">Perlu perbaikan: {stats.revision_needed ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <p className="text-xs font-semibold text-emerald-900">Diterima</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-900">{stats.accepted ?? 0}</p>
          <p className="mt-1 text-xs text-emerald-800">Sedang diproses: {stats.in_progress ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
          <p className="text-xs font-semibold text-sky-900">Konten &amp; Dewan Guru</p>
          <p className="mt-2 text-3xl font-extrabold text-sky-900">{stats.teachers_count ?? 0} Guru</p>
          <p className="mt-1 text-xs text-sky-800">{stats.news_count ?? 0} Berita • {stats.events_count ?? 0} Agenda</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">Aktivitas Verifikasi PPDB Terbaru</h2>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">Belum ada aktivitas pendaftaran PPDB.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recent.map((item) => (
                <div key={item.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {item.registration?.full_name}{' '}
                      <span className="text-xs font-medium text-slate-500">({item.registration?.registration_number || '-'})</span>
                    </p>
                    <p className="text-xs text-slate-600">{item.notes || '-'}</p>
                    <p className="text-[11px] text-slate-500">{formatDateId(item.created_at)}</p>
                  </div>
                  <StatusBadge status={item.new_status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Aksi Cepat Administrator</h2>
          <div className="mt-4 space-y-2.5">
            <Link to="/admin/ppdb" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5"><ClipboardList className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" /> Kelola &amp; Verifikasi PPDB</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/admin/konten" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5"><Newspaper className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /> Kelola Berita, Agenda &amp; Galeri</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/admin/guru" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5"><Users className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" /> Kelola Data Guru &amp; Akun</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/admin/sekolah" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5"><FileCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /> Kelola Profil SMP/SMK, Jurusan &amp; Fasilitas</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
