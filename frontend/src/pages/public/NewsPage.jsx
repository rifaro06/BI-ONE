import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Search } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { EmptyState, ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

export function NewsPage() {
  const [tab, setTab] = useState('news');
  const [search, setSearch] = useState('');
  const [news, setNews] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [nRes, aRes] = await Promise.all([
        publicService.getNews({ search }),
        publicService.getAnnouncements(),
      ]);
      setNews(nRes.data || []);
      setAnnouncements(aRes.data || []);
    } catch {
      setError('Gagal memuat berita dan pengumuman.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bione-container py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Publikasi Sekolah</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Berita &amp; Pengumuman</h1>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 sm:w-auto" role="tablist" aria-label="Pilih jenis publikasi">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'news'}
              onClick={() => setTab('news')}
              className={`min-h-10 flex-1 rounded-lg px-4 py-1.5 text-xs font-semibold transition-all sm:flex-none ${tab === 'news' ? 'bg-sky-700 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              Berita ({news.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'announcements'}
              onClick={() => setTab('announcements')}
              className={`min-h-10 flex-1 rounded-lg px-4 py-1.5 text-xs font-semibold transition-all sm:flex-none ${tab === 'announcements' ? 'bg-sky-700 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              Pengumuman ({announcements.length})
            </button>
          </div>
          {tab === 'news' ? (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari berita..."
                aria-label="Cari berita"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm transition-colors focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}

        {!loading && !error && tab === 'news' ? (
          news.length === 0 ? (
            <EmptyState title="Belum ada berita" description="Belum ada artikel berita yang diterbitkan." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-sky-300 hover:shadow-sm"
                >
                  <img
                    src={storageUrl(item.thumbnail)}
                    alt={item.title}
                    width="480"
                    height="300"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-sky-700">{item.category}</span>
                      <span>{formatDateId(item.published_at)}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-sky-800">{item.title}</h2>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : null}

        {!loading && !error && tab === 'announcements' ? (
          announcements.length === 0 ? (
            <EmptyState title="Belum ada pengumuman" />
          ) : (
            <div className="space-y-4">
              {announcements.map((a) => (
                <article key={a.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                      <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                      {a.target_audience === 'ppdb' ? 'Pengumuman PPDB' : 'Pengumuman Sekolah'}
                    </span>
                    <span className="text-xs text-slate-500">{formatDateId(a.announcement_date)}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-900">{a.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{a.content}</p>
                </article>
              ))}
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
