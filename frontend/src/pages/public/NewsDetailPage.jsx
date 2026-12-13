import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

export function NewsDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicService.getNewsDetail(slug);
      setArticle(res.article);
      setRelated(res.related || []);
    } catch {
      setError('Artikel berita tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-10"><LoadingState /></div>;
  if (error) return <div className="mx-auto max-w-4xl px-4 py-10"><ErrorState message={error} onRetry={load} /></div>;
  if (!article) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link to="/berita" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Berita &amp; Pengumuman
      </Link>

      <article className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <img
          src={storageUrl(article.thumbnail)}
          alt={article.title}
          width="900"
          height="480"
          className="aspect-[16/9] max-h-[420px] w-full object-cover"
        />
        <div className="p-5 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-800">{article.category}</span>
            <span>{formatDateId(article.published_at)}</span>
            {article.author?.name ? <span>• Oleh {article.author.name}</span> : null}
          </div>
          <h1 className="mt-4 break-words text-2xl font-extrabold text-slate-900 sm:text-3xl">{article.title}</h1>
          <div className="mt-6 whitespace-pre-line break-words text-base leading-relaxed text-slate-700">{article.content}</div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-slate-900">Berita Lainnya</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/berita/${r.slug}`}
                className="rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-sky-300 hover:shadow-sm"
              >
                <p className="text-xs font-semibold text-sky-700">{r.category}</p>
                <p className="mt-1 line-clamp-2 text-sm font-bold text-slate-900">{r.title}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
