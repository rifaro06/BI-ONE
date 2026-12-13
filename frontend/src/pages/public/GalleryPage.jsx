import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { EmptyState, ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

export function GalleryPage() {
  const [items, setItems] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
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
    if (selectedIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) => (idx === null ? null : (idx + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) => (idx === null ? null : (idx - 1 + items.length) % items.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, items.length]);

  const selected = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Dokumentasi Visual</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Galeri Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Dokumentasi foto kegiatan dan lingkungan belajar SMP &amp; SMK Bina Ikhwani Bogor. Klik foto untuk memperbesar.
      </p>

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && items.length === 0 ? <EmptyState title="Galeri belum memiliki foto" /> : null}
        {!loading && !error && items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((g, index) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all hover:border-sky-300 hover:shadow-sm active:scale-[0.99]"
              >
                <div className="overflow-hidden bg-slate-100">
                  <img
                    src={storageUrl(g.image_path)}
                    alt={g.title}
                    width="480"
                    height="300"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">{g.title}</p>
                  {g.caption ? <p className="mt-1 line-clamp-2 text-xs text-slate-600">{g.caption}</p> : null}
                  {g.taken_at ? <p className="mt-1.5 text-[11px] text-slate-500">{formatDateId(g.taken_at)}</p> : null}
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIndex(null);
          }}
        >
          <div className="animate-panel-in w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
              <div className="min-w-0">
                <p id="gallery-modal-title" className="truncate font-bold text-slate-900">{selected.title}</p>
                {items.length > 1 ? (
                  <p className="text-xs text-slate-500">Foto {selectedIndex + 1} dari {items.length}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Tutup pratinjau"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="relative bg-slate-100">
              <img
                src={storageUrl(selected.image_path)}
                alt={selected.title}
                className="max-h-[70vh] w-full object-contain"
              />
              {items.length > 1 ? (
                <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((idx) => (idx - 1 + items.length) % items.length)}
                    aria-label="Foto sebelumnya"
                    className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm transition-colors hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((idx) => (idx + 1) % items.length)}
                    aria-label="Foto berikutnya"
                    className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm transition-colors hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
            {selected.caption ? <p className="p-4 text-sm text-slate-700">{selected.caption}</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
