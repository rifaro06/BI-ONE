import { useEffect, useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { adminService } from '../../services/api';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { ConfirmModal, ErrorState, FeedbackBanner, FieldError, LoadingState, StatusBadge } from '../../components/common/UI';
import { getFieldError, inputBorderClass, isValidEmail, validateRules, withoutFieldError } from '../../utils/formValidation';

export function AdminTeacherPage() {
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({
    name: '',
    unit_scope: 'UMUM',
    position: '',
    subject: '',
    education: '',
    status: 'active',
    create_account: false,
    account_email: '',
    account_password: '',
  });
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setTeachers(await adminService.getTeachers());
    } catch {
      setError('Gagal memuat data guru.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      name: () => (!form.name.trim() ? 'Nama lengkap & gelar guru wajib diisi.' : ''),
      position: () => (!form.position.trim() ? 'Jabatan guru wajib diisi.' : ''),
      account_email: () => {
        if (!form.create_account) return '';
        if (!form.account_email.trim()) return 'Email akun guru wajib diisi.';
        if (!isValidEmail(form.account_email)) return 'Format email akun guru tidak valid.';
        return '';
      },
      account_password: () => {
        if (!form.create_account || !form.account_password) return '';
        if (form.account_password.length < 8) return 'Kata sandi minimal 8 karakter.';
        return '';
      },
    });

    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('unit_scope', form.unit_scope);
      fd.append('position', form.position);
      fd.append('subject', form.subject);
      fd.append('education', form.education);
      fd.append('status', form.status);
      fd.append('create_account', form.create_account ? '1' : '0');
      if (form.create_account) {
        fd.append('account_email', form.account_email);
        if (form.account_password) fd.append('account_password', form.account_password);
      }
      const res = await adminService.createTeacher(fd);
      setForm({
        name: '',
        unit_scope: 'UMUM',
        position: '',
        subject: '',
        education: '',
        status: 'active',
        create_account: false,
        account_email: '',
        account_password: '',
      });
      const extra = res.data?.generated_password ? ` Kata sandi awal: ${res.data.generated_password}` : '';
      setFeedback(res.message + extra);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    try {
      await adminService.deleteTeacher(confirmTarget.id);
      setConfirmTarget(null);
      setFeedback('Data guru berhasil dihapus.');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setConfirmTarget(null);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Kelola Data Dewan Guru</h1>
        <p className="mt-1 text-sm text-slate-600">Tambah, kelola, dan tautkan akun login guru SMP/SMK Bina Ikhwani.</p>
      </div>

      {error ? <ErrorState message={error} /> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form noValidate onSubmit={handleCreate} className="scroll-mt-24 space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-20 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <UserPlus className="h-5 w-5 text-sky-700" />
            Tambah Guru Baru
          </h2>
          <div>
            <input
              aria-invalid={Boolean(getFieldError(fieldErrors, 'name'))}
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'name'));
              }}
              placeholder="Nama lengkap & gelar"
              className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'name')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'name')} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={form.unit_scope} onChange={(e) => setForm((f) => ({ ...f, unit_scope: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
              <option value="UMUM">Unit: SMP &amp; SMK</option>
              <option value="SMP">Unit: SMP</option>
              <option value="SMK">Unit: SMK</option>
            </select>
            <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
              <option value="active">Status: Aktif</option>
              <option value="inactive">Status: Nonaktif</option>
            </select>
          </div>
          <div>
            <input
              aria-invalid={Boolean(getFieldError(fieldErrors, 'position'))}
              value={form.position}
              onChange={(e) => {
                setForm((f) => ({ ...f, position: e.target.value }));
                setFieldErrors((prev) => withoutFieldError(prev, 'position'));
              }}
              placeholder="Jabatan (mis. Guru Matematika)"
              className={`min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'position')))}`}
            />
            <FieldError message={getFieldError(fieldErrors, 'position')} />
          </div>
          <input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Bidang ajar" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
          <input value={form.education} onChange={(e) => setForm((f) => ({ ...f, education: e.target.value }))} placeholder="Pendidikan terakhir" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />

          <label className="flex items-center gap-2 pt-2 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={form.create_account}
              onChange={(e) => {
                setForm((f) => ({ ...f, create_account: e.target.checked }));
                setFieldErrors((prev) => withoutFieldError(withoutFieldError(prev, 'account_email'), 'account_password'));
              }}
            />
            Sekaligus buat akun login Guru
          </label>
          {form.create_account ? (
            <div className="space-y-2 rounded-xl bg-slate-50 p-3">
              <div>
                <input
                  type="email"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'account_email'))}
                  value={form.account_email}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, account_email: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'account_email'));
                  }}
                  placeholder="Email akun guru"
                  className={`min-h-10 w-full rounded-lg border bg-white px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'account_email')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'account_email')} />
              </div>
              <div>
                <input
                  type="password"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'account_password'))}
                  value={form.account_password}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, account_password: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'account_password'));
                  }}
                  placeholder="Password (kosongkan untuk acak otomatis)"
                  className={`min-h-10 w-full rounded-lg border bg-white px-3 text-xs ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'account_password')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'account_password')} />
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 w-full rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Data Guru'}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">Daftar Guru ({teachers.length})</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {teachers.map((t) => (
              <div key={t.id} className="flex flex-col items-start justify-between gap-2 py-3 sm:flex-row sm:items-center sm:gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="break-words text-xs text-slate-600">{t.position} • Unit {t.unit_scope} {t.user?.email ? `• Akun: ${t.user.email}` : ''}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={t.status} />
                  <button type="button" onClick={() => setConfirmTarget(t)} aria-label={`Hapus ${t.name}`} className="rounded-lg p-2 text-red-700 transition-colors hover:bg-red-50">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        title="Hapus Data Guru?"
        message={`Hapus "${confirmTarget?.name}" dari direktori guru?`}
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
