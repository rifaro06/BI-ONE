import { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import { teacherService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors, storageUrl } from '../../services/apiClient';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { ErrorState, FeedbackBanner, FieldError, LoadingState, StatusBadge } from '../../components/common/UI';
import { getFieldError, inputBorderClass, isValidEmail, validateRules, withoutFieldError } from '../../utils/formValidation';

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
  const photoPreviewUrl = useObjectUrl(photoFile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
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
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      name: () => (!form.name.trim() ? 'Nama lengkap & gelar wajib diisi.' : ''),
      position: () => (!form.position.trim() ? 'Jabatan wajib diisi.' : ''),
      contact_email: () =>
        form.contact_email.trim() && !isValidEmail(form.contact_email)
          ? 'Format email kontak tidak valid.'
          : '',
    });

    if (!valid) {
      setFieldErrors(errors);
      setError('Periksa kembali kolom yang bertanda merah.');
      return;
    }

    setSaving(true);
    setFieldErrors({});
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
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Memuat profil guru..." />;
  if (error && !teacher) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="w-full space-y-6">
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
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid items-start gap-6 xl:grid-cols-12">
      <form noValidate onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-8">
        <h2 className="text-lg font-bold text-slate-900">Perbarui Data Profil Pribadi</h2>
        <p className="text-xs text-slate-600">Anda hanya dapat memperbarui informasi profil milik Anda sendiri.</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="t-name" className="block text-sm font-semibold text-slate-800">Nama Lengkap &amp; Gelar</label>
            <input
              id="t-name"
              aria-invalid={Boolean(getFieldError(fieldErrors, 'name'))}
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'name'));
              }}
              className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'name')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'name')} />
          </div>
          <div>
            <label htmlFor="t-position" className="block text-sm font-semibold text-slate-800">Jabatan</label>
            <input
              id="t-position"
              aria-invalid={Boolean(getFieldError(fieldErrors, 'position'))}
              value={form.position}
              onChange={(e) => {
                setForm((f) => ({ ...f, position: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'position'));
              }}
              className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'position')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'position')} />
          </div>
          <div>
            <label htmlFor="t-subject" className="block text-sm font-semibold text-slate-800">Mata Pelajaran / Bidang Ajar</label>
            <input
              id="t-subject"
              value={form.subject}
              onChange={(e) => {
                setForm((f) => ({ ...f, subject: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'subject'));
              }}
              className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'subject')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'subject')} />
          </div>
          <div>
            <label htmlFor="t-edu" className="block text-sm font-semibold text-slate-800">Pendidikan Terakhir</label>
            <input
              id="t-edu"
              value={form.education}
              onChange={(e) => {
                setForm((f) => ({ ...f, education: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'education'));
              }}
              className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'education')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'education')} />
          </div>
          <div>
            <label htmlFor="t-email" className="block text-sm font-semibold text-slate-800">Email Kontak Resmi</label>
            <input
              id="t-email"
              type="email"
              aria-invalid={Boolean(getFieldError(fieldErrors, 'contact_email'))}
              value={form.contact_email}
              onChange={(e) => {
                setForm((f) => ({ ...f, contact_email: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'contact_email'));
              }}
              className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'contact_email')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'contact_email')} />
          </div>
          <div>
            <label htmlFor="t-photo" className="block text-sm font-semibold text-slate-800">Foto Profil (JPG/PNG/WebP, maks. 2 MB)</label>
            <input
              id="t-photo"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => {
                setPhotoFile(e.target.files?.[0] || null);
                setFieldErrors((prev) => withoutFieldError(prev, 'photo'));
              }}
              className="mt-1 block w-full text-xs text-slate-700"
            />
            <FieldError message={getFieldError(fieldErrors, 'photo')} />
            {photoPreviewUrl || teacher?.photo ? (
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
                <img
                  src={photoPreviewUrl || storageUrl(teacher.photo)}
                  alt="Pratinjau foto profil guru"
                  className="h-14 w-14 rounded-lg object-cover border border-slate-200"
                />
                <p className="text-xs text-slate-600">
                  {photoPreviewUrl ? 'Pratinjau foto baru sebelum disimpan.' : 'Foto profil saat ini.'}
                </p>
              </div>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="t-bio" className="block text-sm font-semibold text-slate-800">Biografi Singkat</label>
            <textarea
              id="t-bio"
              rows={4}
              value={form.bio}
              onChange={(e) => {
                setForm((f) => ({ ...f, bio: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'bio'));
              }}
              className={`mt-1 w-full rounded-xl border p-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'bio')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'bio')} />
          </div>
        </div>

        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60">
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Simpan Profil Guru'}
        </button>
      </form>

      <aside className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 xl:col-span-4">
        <h2 className="text-base font-bold text-slate-900">Informasi Hak Akses Guru</h2>
        <p className="text-xs leading-relaxed text-slate-600">
          Pembaruan profil di halaman ini hanya memengaruhi data diri Anda sebagai pendidik. Perubahan nama atau foto langsung tersinkron ke direktori guru apabila status profil aktif.
        </p>
        <div className="rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
          Gunakan foto formal dengan ukuran maksimal 2 MB agar tampil proporsional di portal sekolah.
        </div>
      </aside>
      </div>
    </div>
  );
}
