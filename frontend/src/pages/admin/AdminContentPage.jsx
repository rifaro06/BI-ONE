import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/api';
import { extractErrorMessage } from '../../services/apiClient';
import { ConfirmModal, ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';

export function AdminContentPage() {
  const [tab, setTab] = useState('news');
  const [news, setNews] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);

  const [newsForm, setNewsForm] = useState({ id: null, title: '', category: 'Kegiatan', content: '', status: 'published' });
  const [newsFile, setNewsFile] = useState(null);
  const [annForm, setAnnForm] = useState(() => ({ title: '', content: '', target_audience: 'public', announcement_date: new Date().toISOString().slice(0, 10), status: 'published' }));
  const [eventForm, setEventForm] = useState({ title: '', location: '', start_date: '', status: 'upcoming', description: '' });
  const [actForm, setActForm] = useState(() => ({ title: '', category: 'Keislaman', activity_date: new Date().toISOString().slice(0, 10), description: '' }));
  const [galForm, setGalForm] = useState({ title: '', caption: '', activity_id: '' });
  const [galFile, setGalFile] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [n, a, e, ac, g] = await Promise.all([
        adminService.getNews(),
        adminService.getAnnouncements(),
        adminService.getEvents(),
        adminService.getActivities(),
        adminService.getGalleries(),
      ]);
      setNews(n);
      setAnnouncements(a);
      setEvents(e);
      setActivities(ac);
      setGalleries(g);
    } catch {
      setError('Gagal memuat konten sekolah.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submitNews = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const fd = new FormData();
      fd.append('title', newsForm.title);
      fd.append('category', newsForm.category);
      fd.append('content', newsForm.content);
      fd.append('status', newsForm.status);
      if (newsFile) fd.append('thumbnail', newsFile);
      const res = newsForm.id
        ? await adminService.updateNews(newsForm.id, fd)
        : await adminService.createNews(fd);
      setNewsForm({ id: null, title: '', category: 'Kegiatan', content: '', status: 'published' });
      setNewsFile(null);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const submitAnn = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const res = await adminService.createAnnouncement(annForm);
      setAnnForm({ ...annForm, title: '', content: '' });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const submitEvent = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const res = await adminService.createEvent(eventForm);
      setEventForm({ title: '', location: '', start_date: '', status: 'upcoming', description: '' });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const submitActivity = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const fd = new FormData();
      Object.entries(actForm).forEach(([k, v]) => fd.append(k, v));
      const res = await adminService.createActivity(fd);
      setActForm({ ...actForm, title: '', description: '' });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const submitGallery = async (e) => {
    e.preventDefault();
    if (!galFile) {
      setError('Pilih file foto terlebih dahulu.');
      return;
    }
    setError('');
    setFeedback('');
    try {
      const fd = new FormData();
      fd.append('title', galForm.title);
      fd.append('caption', galForm.caption);
      if (galForm.activity_id) fd.append('activity_id', galForm.activity_id);
      fd.append('image', galFile);
      const res = await adminService.createGallery(fd);
      setGalForm({ title: '', caption: '', activity_id: '' });
      setGalFile(null);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    try {
      if (confirmTarget.kind === 'news') await adminService.deleteNews(confirmTarget.id);
      if (confirmTarget.kind === 'ann') await adminService.deleteAnnouncement(confirmTarget.id);
      if (confirmTarget.kind === 'event') await adminService.deleteEvent(confirmTarget.id);
      if (confirmTarget.kind === 'activity') await adminService.deleteActivity(confirmTarget.id);
      if (confirmTarget.kind === 'gallery') await adminService.deleteGallery(confirmTarget.id);
      setConfirmTarget(null);
      setFeedback('Konten berhasil dihapus.');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setConfirmTarget(null);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Konten Sekolah</h1>
          <p className="mt-1 text-sm text-slate-600">Kelola berita, pengumuman, agenda, kegiatan, dan galeri dokumentasi.</p>
        </div>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          {[
            { id: 'news', label: 'Berita' },
            { id: 'announcements', label: 'Pengumuman' },
            { id: 'events', label: 'Agenda' },
            { id: 'activities', label: 'Kegiatan' },
            { id: 'galleries', label: 'Galeri' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold ${tab === t.id ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error ? <ErrorState message={error} /> : null}
      {feedback ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">{feedback}</div> : null}

      {tab === 'news' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={submitNews} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{newsForm.id ? 'Edit Berita' : 'Tambah Berita Baru'}</h2>
              {newsForm.id ? (
                <button type="button" onClick={() => setNewsForm({ id: null, title: '', category: 'Kegiatan', content: '', status: 'published' })} className="text-xs font-semibold text-slate-600 hover:underline">
                  Batal Edit
                </button>
              ) : null}
            </div>
            <input required value={newsForm.title} onChange={(e) => setNewsForm((f) => ({ ...f, title: e.target.value }))} placeholder="Judul berita" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input required value={newsForm.category} onChange={(e) => setNewsForm((f) => ({ ...f, category: e.target.value }))} placeholder="Kategori" className="min-h-10 rounded-xl border border-slate-300 px-3 text-xs" />
              <select value={newsForm.status} onChange={(e) => setNewsForm((f) => ({ ...f, status: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                <option value="published">Terbitkan Langsung</option>
                <option value="draft">Simpan Draf</option>
              </select>
            </div>
            <textarea required rows={4} value={newsForm.content} onChange={(e) => setNewsForm((f) => ({ ...f, content: e.target.value }))} placeholder="Isi lengkap berita..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
            <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setNewsFile(e.target.files?.[0] || null)} className="block w-full text-xs" />
            <button type="submit" className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white">
              {newsForm.id ? 'Perbarui Berita' : 'Simpan Berita'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900">Daftar Berita ({news.length})</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {news.map((n) => (
                <div key={n.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.category} • {formatDateId(n.published_at || n.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={n.status} />
                    <button
                      type="button"
                      onClick={() => setNewsForm({ id: n.id, title: n.title, category: n.category, content: n.content, status: n.status })}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => setConfirmTarget({ kind: 'news', id: n.id, name: n.title })} aria-label={`Hapus ${n.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'announcements' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={submitAnn} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900">Tambah Pengumuman</h2>
            <input required value={annForm.title} onChange={(e) => setAnnForm((f) => ({ ...f, title: e.target.value }))} placeholder="Judul pengumuman" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={annForm.target_audience} onChange={(e) => setAnnForm((f) => ({ ...f, target_audience: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                <option value="public">Umum</option>
                <option value="ppdb">Khusus PPDB</option>
              </select>
              <input type="date" required value={annForm.announcement_date} onChange={(e) => setAnnForm((f) => ({ ...f, announcement_date: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 px-3 text-xs" />
            </div>
            <textarea required rows={4} value={annForm.content} onChange={(e) => setAnnForm((f) => ({ ...f, content: e.target.value }))} placeholder="Isi pengumuman..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
            <button type="submit" className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white">Terbitkan Pengumuman</button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 divide-y divide-slate-100">
            {announcements.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.target_audience.toUpperCase()} • {formatDateId(a.announcement_date)}</p>
                </div>
                <button type="button" onClick={() => setConfirmTarget({ kind: 'ann', id: a.id, name: a.title })} aria-label={`Hapus ${a.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'events' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={submitEvent} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900">Tambah Agenda / Event</h2>
            <input required value={eventForm.title} onChange={(e) => setEventForm((f) => ({ ...f, title: e.target.value }))} placeholder="Judul agenda" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <input value={eventForm.location} onChange={(e) => setEventForm((f) => ({ ...f, location: e.target.value }))} placeholder="Lokasi acara" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <input type="datetime-local" required value={eventForm.start_date} onChange={(e) => setEventForm((f) => ({ ...f, start_date: e.target.value }))} className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
            <textarea rows={3} value={eventForm.description} onChange={(e) => setEventForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi acara..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
            <button type="submit" className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white">Simpan Agenda</button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 divide-y divide-slate-100">
            {events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{ev.title}</p>
                  <p className="text-xs text-slate-500">{formatDateId(ev.start_date)} • {ev.location || '-'}</p>
                </div>
                <button type="button" onClick={() => setConfirmTarget({ kind: 'event', id: ev.id, name: ev.title })} aria-label={`Hapus ${ev.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'activities' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={submitActivity} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900">Tambah Kegiatan</h2>
            <input required value={actForm.title} onChange={(e) => setActForm((f) => ({ ...f, title: e.target.value }))} placeholder="Nama kegiatan" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input required value={actForm.category} onChange={(e) => setActForm((f) => ({ ...f, category: e.target.value }))} placeholder="Kategori" className="min-h-10 rounded-xl border border-slate-300 px-3 text-xs" />
              <input type="date" required value={actForm.activity_date} onChange={(e) => setActForm((f) => ({ ...f, activity_date: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 px-3 text-xs" />
            </div>
            <textarea rows={3} value={actForm.description} onChange={(e) => setActForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi kegiatan..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
            <button type="submit" className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white">Simpan Kegiatan</button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 divide-y divide-slate-100">
            {activities.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.category} • {formatDateId(a.activity_date)}</p>
                </div>
                <button type="button" onClick={() => setConfirmTarget({ kind: 'activity', id: a.id, name: a.title })} aria-label={`Hapus ${a.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'galleries' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={submitGallery} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900">Unggah Foto Galeri</h2>
            <input required value={galForm.title} onChange={(e) => setGalForm((f) => ({ ...f, title: e.target.value }))} placeholder="Judul foto" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <input value={galForm.caption} onChange={(e) => setGalForm((f) => ({ ...f, caption: e.target.value }))} placeholder="Keterangan singkat" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
            <select value={galForm.activity_id} onChange={(e) => setGalForm((f) => ({ ...f, activity_id: e.target.value }))} className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs">
              <option value="">Terkait Kegiatan (Opsional)</option>
              {activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select>
            <input type="file" required accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setGalFile(e.target.files?.[0] || null)} className="block w-full text-xs" />
            <button type="submit" className="min-h-11 w-full rounded-xl bg-emerald-700 text-sm font-semibold text-white">Unggah ke Galeri</button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 divide-y divide-slate-100">
            {galleries.map((g) => (
              <div key={g.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{g.title}</p>
                  <p className="text-xs text-slate-500">{g.caption || '-'}</p>
                </div>
                <button type="button" onClick={() => setConfirmTarget({ kind: 'gallery', id: g.id, name: g.title })} aria-label={`Hapus ${g.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(confirmTarget)}
        title="Hapus Konten?"
        message={`Apakah Anda yakin ingin menghapus "${confirmTarget?.name}"?`}
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
