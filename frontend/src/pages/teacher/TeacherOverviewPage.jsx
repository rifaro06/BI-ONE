import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Calendar, ClipboardList, FileText, Image, Newspaper, User } from 'lucide-react';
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
  const recentNews = data?.recent_news || [];
  const upcomingEvents = data?.upcoming_events || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Dewan Guru BI ONE</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola berita, agenda, galeri, profil sekolah SMP/SMK, jurusan keahlian, dan profil pribadi Anda.
          </p>
        </div>
        {teacher ? <StatusBadge status={teacher.status || 'active'} /> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Berita &amp; Pengumuman</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{stats.news_count ?? 0}</p>
          <p className="mt-1 text-xs text-slate-600">Pengumuman: {stats.announcements_count ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
          <p className="text-xs font-semibold text-sky-900">Agenda &amp; Kegiatan</p>
          <p className="mt-2 text-3xl font-extrabold text-sky-900">{stats.events_count ?? 0}</p>
          <p className="mt-1 text-xs text-sky-800">Kegiatan sekolah: {stats.activities_count ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <p className="text-xs font-semibold text-emerald-900">Dokumentasi Galeri</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-900">{stats.galleries_count ?? 0}</p>
          <p className="mt-1 text-xs text-emerald-800">Foto kegiatan terpublikasi</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Profil, Jurusan &amp; Fasilitas</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{stats.majors_count ?? 0} Jurusan</p>
          <p className="mt-1 text-xs text-slate-600">
            {stats.profiles_count ?? 0} Jenjang &bull; {stats.facilities_count ?? 0} Fasilitas
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <FileText className="h-5 w-5 text-sky-700" aria-hidden="true" />
                Berita Terbaru
              </h2>
              <Link to="/guru/konten" className="text-xs font-semibold text-sky-700 hover:underline">
                Kelola Berita
              </Link>
            </div>
            {recentNews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">Belum ada berita sekolah.</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {recentNews.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {item.category} &bull; {formatDateId(item.published_at || item.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Calendar className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                Agenda Terdekat
              </h2>
              <Link to="/guru/konten" className="text-xs font-semibold text-sky-700 hover:underline">
                Kelola Agenda
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">Belum ada agenda terjadwal.</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {upcomingEvents.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{ev.title}</p>
                      <p className="text-xs text-slate-500">
                        {formatDateId(ev.start_date)} &bull; {ev.location || 'Sekolah Bina Ikhwani'}
                      </p>
                    </div>
                    <StatusBadge status={ev.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Aksi Cepat Dewan Guru</h2>
          <p className="mt-1 text-xs text-slate-600">
            Pilih menu di bawah ini untuk memperbarui konten publik atau informasi sekolah.
          </p>
          <div className="mt-4 space-y-2.5">
            <Link to="/guru/ppdb" className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-sky-400 hover:bg-sky-50">
              <span className="flex items-center gap-2.5">
                <ClipboardList className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                Pusat Data, Filter &amp; Ekspor PPDB
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/guru/konten?tab=news" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5">
                <Newspaper className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                Kelola Berita, Pengumuman &amp; Agenda
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/guru/konten?tab=activities" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5">
                <Image className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                Kelola Kegiatan &amp; Galeri Sekolah
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </Link>
            <Link to="/guru/sekolah" className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-slate-50">
              <span className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                Edit Profil SMP/SMK, Jurusan &amp; Fasilitas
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
        </section>
      </div>
    </div>
  );
}
