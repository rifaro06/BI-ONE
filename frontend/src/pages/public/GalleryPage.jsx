import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { EmptyState, ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

export function GalleryPage() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicService.getGalleries();
      setItems(res.data || []);
    } catch {
      setError('Gagal memuat galeri foto.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Dokumentasi Visual</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Galeri Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Dokumentasi foto kegiatan dan lingkungan belajar SMP &amp; SMK Bina Ikhwani Bogor.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && items.length === 0 ? <EmptyState title="Galeri belum memiliki foto" /> : null}
        {!loading && !error && items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelected(g)}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition hover:border-sky-300"
              >
                <img src={storageUrl(g.image_path)} alt={g.title} className="h-52 w-full object-cover" />
                <div className="p-4">
                  <p className="text-sm font-bold text-slate-900">{g.title}</p>
                  {g.caption ? <p className="mt-1 text-xs text-slate-600">{g.caption}</p> : null}
                  {g.taken_at ? <p className="mt-1 text-[11px] text-slate-500">{formatDateId(g.taken_at)}</p> : null}
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <p className="font-bold text-slate-900">{selected.title}</p>
              <button type="button" onClick={() => setSelected(null)} aria-label="Tutup pratinjau" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <img src={storageUrl(selected.image_path)} alt={selected.title} className="max-h-[70vh] w-full object-contain bg-slate-100" />
            {selected.caption ? <p className="p-4 text-sm text-slate-700">{selected.caption}</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
