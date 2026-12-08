import { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import { teacherService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, storageUrl } from '../../services/apiClient';
import { ErrorState, LoadingState, StatusBadge } from '../../components/common/UI';

export function TeacherDashboardPage() {
  const { refreshUser } = useAuth();
  const [teacher, setTeacher] = useState(null);
  const [form, setForm] = useState({
    name: '',
    subject: '',
    position: '',
    education: '',
    bio: '',
    contact_email: '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const t = await teacherService.getProfile();
      setTeacher(t);
      setForm({
        name: t.name || '',
        subject: t.subject || '',
        position: t.position || '',
        education: t.education || '',
        bio: t.bio || '',
        contact_email: t.contact_email || '',
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal memuat profil guru.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ''));
      if (photoFile) fd.append('photo', photoFile);
      const res = await teacherService.updateProfile(fd);
      setTeacher(res.data);
      setPhotoFile(null);
      setFeedback(res.message);
      await refreshUser();
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal memperbarui profil guru.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Memuat profil guru..." />;
  if (error && !teacher) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          {teacher?.photo ? (
            <img src={storageUrl(teacher.photo)} alt={teacher.name} className="h-16 w-16 rounded-2xl border border-slate-200 object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-800">
              <User className="h-8 w-8" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{teacher?.name}</h1>
            <p className="text-sm text-slate-600">{teacher?.position} • Unit {teacher?.unit_scope}</p>
          </div>
        </div>
        <StatusBadge status={teacher?.status || 'active'} />
      </div>

      {error ? <ErrorState message={error} /> : null}
      {feedback ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">{feedback}</div> : null}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Perbarui Data Profil Pribadi</h2>
        <p className="text-xs text-slate-600">Anda hanya dapat memperbarui informasi profil milik Anda sendiri.</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="t-name" className="block text-sm font-semibold text-slate-800">Nama Lengkap &amp; Gelar</label>
            <input id="t-name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="t-position" className="block text-sm font-semibold text-slate-800">Jabatan</label>
            <input id="t-position" required value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="t-subject" className="block text-sm font-semibold text-slate-800">Mata Pelajaran / Bidang Ajar</label>
            <input id="t-subject" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="t-edu" className="block text-sm font-semibold text-slate-800">Pendidikan Terakhir</label>
            <input id="t-edu" value={form.education} onChange={(e) => setForm((f) => ({ ...f, education: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="t-email" className="block text-sm font-semibold text-slate-800">Email Kontak Resmi</label>
            <input id="t-email" type="email" value={form.contact_email} onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="t-photo" className="block text-sm font-semibold text-slate-800">Foto Profil (JPG/PNG/WebP, maks. 2 MB)</label>
            <input id="t-photo" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs text-slate-700" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="t-bio" className="block text-sm font-semibold text-slate-800">Biografi Singkat</label>
            <textarea id="t-bio" rows={4} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm" />
          </div>
        </div>

        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60">
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Simpan Profil Guru'}
        </button>
      </form>
    </div>
  );
}
