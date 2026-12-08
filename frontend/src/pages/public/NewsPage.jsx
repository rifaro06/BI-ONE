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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Publikasi Sekolah</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Berita &amp; Pengumuman</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('news')}
              className={`min-h-10 rounded-lg px-4 py-1.5 text-xs font-semibold ${tab === 'news' ? 'bg-sky-700 text-white' : 'text-slate-700'}`}
            >
              Berita ({news.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('announcements')}
              className={`min-h-10 rounded-lg px-4 py-1.5 text-xs font-semibold ${tab === 'announcements' ? 'bg-sky-700 text-white' : 'text-slate-700'}`}
            >
              Pengumuman ({announcements.length})
            </button>
          </div>
          {tab === 'news' ? (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari berita..."
                aria-label="Cari berita"
                className="min-h-10 rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm"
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
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-sky-300"
                >
                  <img src={storageUrl(item.thumbnail)} alt={item.title} className="h-44 w-full object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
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
