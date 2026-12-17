import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { EmptyState, ErrorState, LoadingState, formatDateId } from '../../components/common/UI';

const TATA_TERTIB_ITEMS = [
  { id: 'tt-6', title: 'Sampul Tata Tertib Sekolah Bina Ikhwani', image_path: 'foto/tata-tertib-6.jpg', caption: 'Panduan Tata Tertib Siswa Sekolah Bina Ikhwani Dramaga - Bogor.' },
  { id: 'tt-1', title: 'Tata Tertib Bagian 1 — Kedisiplinan & Seragam', image_path: 'foto/tata-tertib-1.jpg', caption: 'Masuk sekolah tepat waktu, berpenampilan rapi, bertutur kata baik, dan memakai seragam sesuai ketentuan.' },
  { id: 'tt-2', title: 'Tata Tertib Bagian 2 — Pakaian & Penampilan', image_path: 'foto/tata-tertib-2.jpg', caption: 'Ketentuan pakaian sopan menutup aurat, kaos kaki, serta larangan make-up dan perhiasan berlebihan.' },
  { id: 'tt-3', title: 'Tata Tertib Bagian 3 — Atribut & Ketertiban', image_path: 'foto/tata-tertib-3.jpg', caption: 'Atribut sekolah lengkap, larangan bermain gim saat pelajaran, perkelahian, dan benda berbahaya.' },
  { id: 'tt-4', title: 'Tata Tertib Bagian 4 — Kebersihan & Budaya 3S', image_path: 'foto/tata-tertib-4.jpg', caption: 'Izin keluar sekolah, menjaga kebersihan kelas, menaati peraturan, serta budaya 3S (Senyum, Salam, Sapa).' },
  { id: 'tt-5', title: 'Tata Tertib Bagian 5 — Ketentuan Sanksi', image_path: 'foto/tata-tertib-5.jpg', caption: 'Penegakan sanksi berupa teguran dan pembinaan sesuai aturan sekolah yang berlaku.' },
];

export function GalleryPage() {
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [lightboxList, setLightboxList] = useState([]);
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

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map((g) => g.activity?.category).filter(Boolean)));
    return ['Semua', ...cats];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'Semua') return items;
    return items.filter((g) => g.activity?.category === selectedCategory);
  }, [items, selectedCategory]);

  useEffect(() => {
    if (selectedIndex === null || lightboxList.length === 0) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) => (idx === null ? null : (idx + 1) % lightboxList.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) => (idx === null ? null : (idx - 1 + lightboxList.length) % lightboxList.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, lightboxList.length]);

  const selected = selectedIndex !== null ? lightboxList[selectedIndex] : null;

  return (
    <div className="bione-container py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Dokumentasi Visual</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Galeri Sekolah</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Dokumentasi foto kegiatan dan lingkungan belajar SMP &amp; SMK Bina Ikhwani Bogor. Pilih kategori untuk menyaring foto atau klik foto untuk memperbesar.
      </p>

      {!loading && !error && categories.length > 1 ? (
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori galeri">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-10 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50'
                }`}
              >
                {cat === 'Semua' ? 'Semua Foto' : cat}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-8">
        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && filteredItems.length === 0 ? <EmptyState title="Galeri belum memiliki foto pada kategori ini" /> : null}
        {!loading && !error && filteredItems.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((g, index) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setLightboxList(filteredItems);
                  setSelectedIndex(index);
                }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all hover:border-sky-300 hover:shadow-sm active:scale-[0.99]"
              >
                <div className="overflow-hidden bg-slate-100">
                  <img
                    src={storageUrl(g.image_path)}
                    alt={g.title}
                    width="480"
                    height="300"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {g.activity?.category ? (
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-900">
                        {g.activity.category}
                      </span>
                    ) : null}
                    {g.taken_at ? <span className="text-[11px] text-slate-500">{formatDateId(g.taken_at)}</span> : null}
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900 group-hover:text-sky-800">{g.title}</p>
                  {g.caption ? <p className="mt-1 line-clamp-2 text-xs text-slate-600">{g.caption}</p> : null}
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <section className="mt-12 border-t border-slate-200 pt-10">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Kedisiplinan &amp; Budaya Sekolah</p>
        <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Tata Tertib Sekolah Bina Ikhwani</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Panduan ketertiban, kerapihan seragam, dan budaya 3S peserta didik. Klik kartu untuk membaca ukuran penuh.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TATA_TERTIB_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setLightboxList(TATA_TERTIB_ITEMS);
                setSelectedIndex(idx);
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all hover:border-sky-300 hover:shadow-sm active:scale-[0.99]"
            >
              <div className="overflow-hidden bg-slate-100">
                <img
                  src={storageUrl(item.image_path)}
                  alt={item.title}
                  className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">{item.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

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
                {lightboxList.length > 1 ? (
                  <p className="text-xs text-slate-500">Foto {selectedIndex + 1} dari {lightboxList.length}</p>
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
              {lightboxList.length > 1 ? (
                <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((idx) => (idx - 1 + lightboxList.length) % lightboxList.length)}
                    aria-label="Foto sebelumnya"
                    className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm transition-colors hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((idx) => (idx + 1) % lightboxList.length)}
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
