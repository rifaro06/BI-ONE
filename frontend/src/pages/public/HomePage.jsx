import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Building2, Calendar, CheckCircle2, GraduationCap, MapPin, Megaphone, Newspaper } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';

export function HomePage() {
  const { data, loading, error, reload: load } = useAsyncFetch(
    publicService.getHome,
    'Gagal memuat ringkasan beranda sekolah.',
  );

  const smp = data?.profiles?.find((p) => p.school_level === 'SMP');
  const smk = data?.profiles?.find((p) => p.school_level === 'SMK');
  const majors = data?.majors || [];
  const news = data?.latest_news || [];
  const events = data?.upcoming_events || [];
  const galleries = data?.galleries || [];
  const announcements = data?.announcements || [];
  const facilities = data?.facilities || [];

  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="bione-container grid items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Portal Resmi SMP &amp; SMK Bina Ikhwani Bogor
            </p>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              One School. One Platform. <span className="text-sky-700">One Future.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Platform informasi sekolah terpadu dan layanan Penerimaan Peserta Didik Baru (PPDB) daring untuk jenjang{' '}
              <strong className="font-semibold text-slate-900">SMP</strong> dan{' '}
              <strong className="font-semibold text-slate-900">SMK Bina Ikhwani Bogor</strong>.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/daftar"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-800 active:scale-[0.99]"
              >
                Daftar PPDB Sekarang
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/profil"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-all hover:bg-slate-50 active:scale-[0.99]"
              >
                Lihat Profil Sekolah
              </Link>
            </div>

            <div className="mt-8 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-700">Jenjang SMP &amp; SMK Terpadu</p>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-700">Pendaftaran &amp; Berkas PPDB Daring</p>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-700">Pantau Status Seleksi Real-Time</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
              <img
                src="/images/sekolah-1.png"
                alt="Lingkungan Sekolah SMP dan SMK Bina Ikhwani Bogor"
                width="800"
                height="500"
                fetchPriority="high"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-700">
                  <MapPin className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                  <span className="break-words">{smp?.address || 'Jl. Cibeureum Petir, Kec. Dramaga, Kabupaten Bogor'}</span>
                </div>
                <Link to="/kontak" className="shrink-0 text-xs font-semibold text-sky-700 hover:underline">
                  Lihat Kontak &amp; Lokasi
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="bione-container py-10">
          <LoadingState message="Memuat ringkasan unit, berita, dan galeri..." />
        </div>
      ) : null}

      {!loading && error ? (
        <div className="bione-container py-10">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : null}

      {!loading && !error ? (
        <>

      <section className="bione-container py-12">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Unit Pendidikan</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">SMP dan SMK Bina Ikhwani Bogor</h2>
          </div>
          <Link to="/program" className="text-sm font-semibold text-sky-700 hover:underline">
            Jelajahi Program Pendidikan
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Jenjang SMP
              </span>
              {smp?.npsn ? <span className="text-xs font-medium text-slate-500">NPSN: {smp.npsn}</span> : null}
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">{smp?.school_name || 'SMP Bina Ikhwani Bogor'}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{smp?.vision || 'Pendidikan menengah pertama berbasis pembinaan akhlak dan akademik.'}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/profil?jenjang=SMP" className="text-sm font-semibold text-sky-700 hover:underline">
                Detail Profil SMP
              </Link>
              <Link to="/ppdb" className="text-sm font-semibold text-emerald-700 hover:underline">
                Alur PPDB SMP
              </Link>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                Jenjang SMK
              </span>
              {smk?.npsn ? <span className="text-xs font-medium text-slate-500">NPSN: {smk.npsn}</span> : null}
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">{smk?.school_name || 'SMK Bina Ikhwani Bogor'}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{smk?.vision || 'Pendidikan kejuruan siap kerja dan berkarakter Islami.'}</p>
            {majors.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {majors.map((m) => (
                  <span key={m.id} className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-900">
                    {m.name}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/profil?jenjang=SMK" className="text-sm font-semibold text-sky-700 hover:underline">
                Detail Profil SMK
              </Link>
              <Link to="/program" className="text-sm font-semibold text-emerald-700 hover:underline">
                Lihat Kompetensi Keahlian
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="bione-container grid gap-8 py-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <Newspaper className="h-5 w-5 text-sky-700" aria-hidden="true" />
                Berita Terbaru
              </h2>
              <Link to="/berita" className="text-sm font-semibold text-sky-700 hover:underline">
                Semua Berita
              </Link>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {news.length === 0 ? (
                <p className="text-sm text-slate-600">Belum ada berita diterbitkan.</p>
              ) : (
                news.map((item) => (
                  <Link
                    key={item.id}
                    to={`/berita/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 transition-all hover:border-sky-300 hover:bg-white hover:shadow-sm"
                  >
                    <img
                      src={storageUrl(item.thumbnail)}
                      alt={item.title}
                      width="480"
                      height="300"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-xs font-semibold text-sky-700">{item.category}</span>
                      <h3 className="mt-1 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-sky-800">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600">{item.excerpt}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Megaphone className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  Pengumuman
                </h2>
                <Link to="/berita" className="text-xs font-semibold text-sky-700 hover:underline">
                  Lihat Semua
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {announcements.length === 0 ? (
                  <p className="text-sm text-slate-600">Belum ada pengumuman aktif.</p>
                ) : (
                  announcements.map((a) => (
                    <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-emerald-800">{formatDateId(a.announcement_date)}</p>
                      <h3 className="mt-1 text-sm font-bold text-slate-900">{a.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">{a.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Calendar className="h-5 w-5 text-sky-700" aria-hidden="true" />
                  Agenda Terdekat
                </h2>
                <Link to="/agenda" className="text-xs font-semibold text-sky-700 hover:underline">
                  Semua Agenda
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {events.length === 0 ? (
                  <p className="text-sm text-slate-600">Belum ada agenda terjadwal.</p>
                ) : (
                  events.map((ev) => (
                    <div key={ev.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{ev.title}</p>
                        <p className="mt-1 text-xs text-slate-600">
                          {formatDateId(ev.start_date)} • {ev.location || 'Sekolah Bina Ikhwani'}
                        </p>
                      </div>
                      <StatusBadge status={ev.status} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bione-container py-12">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Building2 className="h-5 w-5 text-sky-700" aria-hidden="true" />
            Dokumentasi &amp; Galeri Sekolah
          </h2>
          <Link to="/galeri" className="text-sm font-semibold text-sky-700 hover:underline">
            Buka Galeri
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galleries.map((g) => (
            <Link
              key={g.id}
              to="/galeri"
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-sky-300 hover:shadow-sm"
            >
              <img
                src={storageUrl(g.image_path)}
                alt={g.title}
                width="480"
                height="320"
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="p-3.5">
                <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">{g.title}</p>
                {g.caption ? <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{g.caption}</p> : null}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {facilities.length > 0 ? (
        <section className="border-t border-slate-200 bg-white">
          <div className="bione-container py-12">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Sarana &amp; Prasarana</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Fasilitas Penunjang Belajar</h2>
              </div>
              <Link to="/fasilitas" className="text-sm font-semibold text-sky-700 hover:underline">
                Semua Fasilitas
              </Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {facilities.map((f) => (
                <article key={f.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/40 transition-all hover:border-sky-300 hover:bg-white hover:shadow-sm">
                  <img
                    src={storageUrl(f.image_path)}
                    alt={f.name}
                    width="480"
                    height="300"
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-4">
                    <span className="inline-block rounded-md bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
                      {f.category}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{f.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{f.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
        </>
      ) : null}
    </div>
  );
}
