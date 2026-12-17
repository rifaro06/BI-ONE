import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/api';
import { extractErrorMessage, extractFieldErrors, storageUrl } from '../../services/apiClient';
import { ConfirmModal, ErrorState, FeedbackBanner, FieldError, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';
import { getFieldError, inputBorderClass, validateRules, withoutFieldError } from '../../utils/formValidation';

const VALID_TABS = ['news', 'announcements', 'events', 'activities', 'galleries'];

export function AdminContentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = VALID_TABS.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'news';
  const [tab, setTab] = useState(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [news, setNews] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);

  const [newsForm, setNewsForm] = useState({ id: null, title: '', category: 'Kegiatan', content: '', status: 'published' });
  const [newsFile, setNewsFile] = useState(null);
  const [annForm, setAnnForm] = useState(() => ({ title: '', content: '', target_audience: 'public', announcement_date: new Date().toISOString().slice(0, 10), status: 'published' }));
  const [eventForm, setEventForm] = useState({ title: '', location: '', start_date: '', status: 'upcoming', description: '' });
  const [actForm, setActForm] = useState(() => ({ id: null, title: '', category: 'Keislaman & Karakter', activity_date: new Date().toISOString().slice(0, 10), description: '' }));
  const [actFile, setActFile] = useState(null);
  const [galForm, setGalForm] = useState({ id: null, title: '', caption: '', activity_id: '', taken_at: new Date().toISOString().slice(0, 10) });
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

    const { valid, errors } = validateRules({
      title: () => (!newsForm.title.trim() ? 'Judul berita wajib diisi.' : ''),
      category: () => (!newsForm.category.trim() ? 'Kategori berita wajib diisi.' : ''),
      content: () => (!newsForm.content.trim() ? 'Isi berita wajib diisi.' : ''),
    });
    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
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
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const submitAnn = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      title: () => (!annForm.title.trim() ? 'Judul pengumuman wajib diisi.' : ''),
      announcement_date: () => (!annForm.announcement_date ? 'Tanggal pengumuman wajib diisi.' : ''),
      content: () => (!annForm.content.trim() ? 'Isi pengumuman wajib diisi.' : ''),
    });
    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await adminService.createAnnouncement(annForm);
      setAnnForm({ ...annForm, title: '', content: '' });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const submitEvent = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      title: () => (!eventForm.title.trim() ? 'Judul agenda wajib diisi.' : ''),
      start_date: () => (!eventForm.start_date ? 'Tanggal & waktu agenda wajib diisi.' : ''),
    });
    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await adminService.createEvent(eventForm);
      setEventForm({ title: '', location: '', start_date: '', status: 'upcoming', description: '' });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const submitActivity = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      title: () => (!actForm.title.trim() ? 'Nama kegiatan wajib diisi.' : ''),
      category: () => (!actForm.category.trim() ? 'Kategori kegiatan wajib diisi.' : ''),
      activity_date: () => (!actForm.activity_date ? 'Tanggal kegiatan wajib diisi.' : ''),
    });
    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', actForm.title);
      fd.append('category', actForm.category);
      fd.append('activity_date', actForm.activity_date);
      fd.append('description', actForm.description || '');
      if (actFile) fd.append('cover_image', actFile);
      const res = actForm.id
        ? await adminService.updateActivity(actForm.id, fd)
        : await adminService.createActivity(fd);
      setActForm({ id: null, title: '', category: 'Keislaman & Karakter', activity_date: new Date().toISOString().slice(0, 10), description: '' });
      setActFile(null);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const submitGallery = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      title: () => (!galForm.title.trim() ? 'Judul foto wajib diisi.' : ''),
      image: () => (!galForm.id && !galFile ? 'Pilih file foto terlebih dahulu.' : ''),
    });
    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', galForm.title);
      fd.append('caption', galForm.caption || '');
      if (galForm.activity_id) fd.append('activity_id', galForm.activity_id);
      if (galForm.taken_at) fd.append('taken_at', galForm.taken_at);
      if (galFile) fd.append('image', galFile);
      const res = galForm.id
        ? await adminService.updateGallery(galForm.id, fd)
        : await adminService.createGallery(fd);
      setGalForm({ id: null, title: '', caption: '', activity_id: '', taken_at: new Date().toISOString().slice(0, 10) });
      setGalFile(null);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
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
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1" role="tablist" aria-label="Pilih kategori konten">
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
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setSearchParams({ tab: t.id });
                setFieldErrors({});
                setError('');
              }}
              className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-all ${tab === t.id ? 'bg-sky-700 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error ? <ErrorState message={error} /> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      {tab === 'news' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form noValidate onSubmit={submitNews} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{newsForm.id ? 'Edit Berita' : 'Tambah Berita Baru'}</h2>
              {newsForm.id ? (
                <button type="button" onClick={() => setNewsForm({ id: null, title: '', category: 'Kegiatan', content: '', status: 'published' })} className="text-xs font-semibold text-slate-600 hover:underline">
                  Batal Edit
                </button>
              ) : null}
            </div>
            <div>
              <input
                aria-invalid={Boolean(getFieldError(fieldErrors, 'title'))}
                value={newsForm.title}
                onChange={(e) => {
                  setNewsForm((f) => ({ ...f, title: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'title'));
                }}
                placeholder="Judul berita"
                className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'title')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'title')} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'category'))}
                  value={newsForm.category}
                  onChange={(e) => {
                    setNewsForm((f) => ({ ...f, category: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'category'));
                  }}
                  placeholder="Kategori"
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'category')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'category')} />
              </div>
              <select value={newsForm.status} onChange={(e) => setNewsForm((f) => ({ ...f, status: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                <option value="published">Terbitkan Langsung</option>
                <option value="draft">Simpan Draf</option>
              </select>
            </div>
            <div>
              <textarea
                rows={4}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'content'))}
                value={newsForm.content}
                onChange={(e) => {
                  setNewsForm((f) => ({ ...f, content: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'content'));
                }}
                placeholder="Isi lengkap berita..."
                className={`w-full rounded-xl border p-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'content')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'content')} />
            </div>
            <div>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => {
                  setNewsFile(e.target.files?.[0] || null);
                  setFieldErrors((prev) => withoutFieldError(prev, 'thumbnail'));
                }}
                className="block w-full text-xs"
              />
              <FieldError message={getFieldError(fieldErrors, 'thumbnail')} />
            </div>
            <button type="submit" disabled={submitting} className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60">
              {submitting ? 'Menyimpan...' : newsForm.id ? 'Perbarui Berita' : 'Simpan Berita'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900">Daftar Berita ({news.length})</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {news.map((n) => (
                <div key={n.id} className="flex flex-col items-start justify-between gap-2 py-3 sm:flex-row sm:items-center sm:gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.category} • {formatDateId(n.published_at || n.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={n.status} />
                    <button
                      type="button"
                      onClick={() => setNewsForm({ id: n.id, title: n.title, category: n.category, content: n.content, status: n.status })}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => setConfirmTarget({ kind: 'news', id: n.id, name: n.title })} aria-label={`Hapus ${n.title}`} className="rounded-lg p-2 text-red-700 transition-colors hover:bg-red-50">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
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
          <form noValidate onSubmit={submitAnn} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900">Tambah Pengumuman</h2>
            <div>
              <input
                aria-invalid={Boolean(getFieldError(fieldErrors, 'title'))}
                value={annForm.title}
                onChange={(e) => {
                  setAnnForm((f) => ({ ...f, title: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'title'));
                }}
                placeholder="Judul pengumuman"
                className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'title')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'title')} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={annForm.target_audience} onChange={(e) => setAnnForm((f) => ({ ...f, target_audience: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                <option value="public">Umum</option>
                <option value="ppdb">Khusus PPDB</option>
              </select>
              <div>
                <input
                  type="date"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'announcement_date'))}
                  value={annForm.announcement_date}
                  onChange={(e) => {
                    setAnnForm((f) => ({ ...f, announcement_date: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'announcement_date'));
                  }}
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'announcement_date')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'announcement_date')} />
              </div>
            </div>
            <div>
              <textarea
                rows={4}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'content'))}
                value={annForm.content}
                onChange={(e) => {
                  setAnnForm((f) => ({ ...f, content: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'content'));
                }}
                placeholder="Isi pengumuman..."
                className={`w-full rounded-xl border p-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'content')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'content')} />
            </div>
            <button type="submit" disabled={submitting} className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60">
              {submitting ? 'Menyimpan...' : 'Terbitkan Pengumuman'}
            </button>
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
          <form noValidate onSubmit={submitEvent} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900">Tambah Agenda / Event</h2>
            <div>
              <input
                aria-invalid={Boolean(getFieldError(fieldErrors, 'title'))}
                value={eventForm.title}
                onChange={(e) => {
                  setEventForm((f) => ({ ...f, title: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'title'));
                }}
                placeholder="Judul agenda"
                className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'title')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'title')} />
            </div>
            <input value={eventForm.location} onChange={(e) => setEventForm((f) => ({ ...f, location: e.target.value }))} placeholder="Lokasi acara" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <div>
              <input
                type="datetime-local"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'start_date'))}
                value={eventForm.start_date}
                onChange={(e) => {
                  setEventForm((f) => ({ ...f, start_date: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'start_date'));
                }}
                className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'start_date')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'start_date')} />
            </div>
            <textarea rows={3} value={eventForm.description} onChange={(e) => setEventForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi acara..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
            <button type="submit" disabled={submitting} className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60">
              {submitting ? 'Menyimpan...' : 'Simpan Agenda'}
            </button>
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
          <form noValidate onSubmit={submitActivity} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">{actForm.id ? 'Edit Kegiatan' : 'Tambah Kegiatan'}</h2>
              {actForm.id ? (
                <button
                  type="button"
                  onClick={() => {
                    setActForm({ id: null, title: '', category: 'Keislaman & Karakter', activity_date: new Date().toISOString().slice(0, 10), description: '' });
                    setActFile(null);
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Batal Edit
                </button>
              ) : null}
            </div>
            <div>
              <input
                aria-invalid={Boolean(getFieldError(fieldErrors, 'title'))}
                value={actForm.title}
                onChange={(e) => {
                  setActForm((f) => ({ ...f, title: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'title'));
                }}
                placeholder="Nama kegiatan"
                className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'title')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'title')} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'category'))}
                  value={actForm.category}
                  onChange={(e) => {
                    setActForm((f) => ({ ...f, category: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'category'));
                  }}
                  placeholder="Kategori"
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'category')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'category')} />
              </div>
              <div>
                <input
                  type="date"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'activity_date'))}
                  value={actForm.activity_date}
                  onChange={(e) => {
                    setActForm((f) => ({ ...f, activity_date: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'activity_date'));
                  }}
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'activity_date')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'activity_date')} />
              </div>
            </div>
            <textarea rows={3} value={actForm.description} onChange={(e) => setActForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi kegiatan..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
            <div>
              <label htmlFor="activity_cover" className="block text-xs font-semibold text-slate-600 mb-1">
                Foto Sampul Kegiatan (Opsional, maks. 2 MB)
              </label>
              <input
                id="activity_cover"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => setActFile(e.target.files?.[0] || null)}
                className="block w-full text-xs"
              />
            </div>
            <button type="submit" disabled={submitting} className="min-h-11 w-full rounded-xl bg-sky-700 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60">
              {submitting ? 'Menyimpan...' : actForm.id ? 'Perbarui Kegiatan' : 'Simpan Kegiatan'}
            </button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 divide-y divide-slate-100">
            {activities.map((a) => (
              <div key={a.id} className="flex flex-col items-start justify-between gap-2 py-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.category} • {formatDateId(a.activity_date)}</p>
                  {a.description ? <p className="mt-1 line-clamp-2 text-xs text-slate-600">{a.description}</p> : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActForm({
                        id: a.id,
                        title: a.title,
                        category: a.category,
                        activity_date: (a.activity_date || '').slice(0, 10),
                        description: a.description || '',
                      });
                      setActFile(null);
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => setConfirmTarget({ kind: 'activity', id: a.id, name: a.title })} aria-label={`Hapus ${a.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'galleries' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form noValidate onSubmit={submitGallery} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">{galForm.id ? 'Edit Deskripsi / Foto Galeri' : 'Unggah Foto Galeri'}</h2>
              {galForm.id ? (
                <button
                  type="button"
                  onClick={() => {
                    setGalForm({ id: null, title: '', caption: '', activity_id: '', taken_at: new Date().toISOString().slice(0, 10) });
                    setGalFile(null);
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Batal Edit
                </button>
              ) : null}
            </div>
            <div>
              <input
                aria-invalid={Boolean(getFieldError(fieldErrors, 'title'))}
                value={galForm.title}
                onChange={(e) => {
                  setGalForm((f) => ({ ...f, title: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'title'));
                }}
                placeholder="Judul foto"
                className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'title')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'title')} />
            </div>
            <textarea
              rows={3}
              value={galForm.caption}
              onChange={(e) => setGalForm((f) => ({ ...f, caption: e.target.value }))}
              placeholder="Deskripsi / keterangan foto kegiatan..."
              className="w-full rounded-xl border border-slate-300 p-3 text-xs"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select value={galForm.activity_id} onChange={(e) => setGalForm((f) => ({ ...f, activity_id: e.target.value }))} className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs">
                <option value="">Kegiatan / Kategori (Opsional)</option>
                {activities.map((a) => <option key={a.id} value={a.id}>{a.category} — {a.title}</option>)}
              </select>
              <input
                type="date"
                value={galForm.taken_at}
                onChange={(e) => setGalForm((f) => ({ ...f, taken_at: e.target.value }))}
                className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="gal_image" className="block text-xs font-semibold text-slate-600 mb-1">
                {galForm.id ? 'Ganti File Foto (Opsional, maks. 2 MB)' : 'File Foto (Wajib, maks. 2 MB)'}
              </label>
              <input
                id="gal_image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'image'))}
                onChange={(e) => {
                  setGalFile(e.target.files?.[0] || null);
                  setFieldErrors((prev) => withoutFieldError(prev, 'image'));
                }}
                className="block w-full text-xs"
              />
              <FieldError message={getFieldError(fieldErrors, 'image')} />
            </div>
            <button type="submit" disabled={submitting} className="min-h-11 w-full rounded-xl bg-emerald-700 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60">
              {submitting ? 'Menyimpan...' : galForm.id ? 'Perbarui Foto Galeri' : 'Unggah ke Galeri'}
            </button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 divide-y divide-slate-100">
            {galleries.map((g) => (
              <div key={g.id} className="flex flex-col items-start justify-between gap-3 py-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  <img
                    src={storageUrl(g.image_path)}
                    alt={g.title}
                    className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{g.title}</p>
                    <p className="text-[11px] font-semibold text-sky-800">
                      {g.activity?.category ? `${g.activity.category} • ` : ''}{g.activity?.title || 'Tanpa kegiatan tertaut'}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{g.caption || '-'}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGalForm({
                        id: g.id,
                        title: g.title || '',
                        caption: g.caption || '',
                        activity_id: g.activity_id ? String(g.activity_id) : '',
                        taken_at: (g.taken_at || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
                      });
                      setGalFile(null);
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => setConfirmTarget({ kind: 'gallery', id: g.id, name: g.title })} aria-label={`Hapus ${g.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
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
