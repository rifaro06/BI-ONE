import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { FeedbackBanner, FieldError } from '../../components/common/UI';
import { getFieldError, inputBorderClass, validateRules, withoutFieldError } from '../../utils/formValidation';

export function AccountProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: user.name || '',
      phone: user.phone || '',
    }));
  }, [user]);

  const roleLabel =
    user?.role === 'admin' ? 'Administrator' : user?.role === 'teacher' ? 'Dewan Guru' : 'Calon Siswa';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const changingPassword = Boolean(form.new_password || form.new_password_confirmation || form.current_password);
    const trimmedPhone = form.phone.trim();
    const { valid, errors } = validateRules({
      name: () => {
        if (!form.name.trim()) return 'Nama lengkap wajib diisi.';
        if (form.name.trim().length < 3) return 'Nama lengkap minimal 3 karakter.';
        return '';
      },
      phone: () => {
        if (trimmedPhone && trimmedPhone.length < 8) return 'Nomor telepon / WhatsApp minimal 8 karakter.';
        return '';
      },
      current_password: () =>
        changingPassword && !form.current_password ? 'Kata sandi saat ini wajib diisi.' : '',
      new_password: () => {
        if (!changingPassword) return '';
        if (!form.new_password) return 'Kata sandi baru wajib diisi.';
        if (form.new_password.length < 8) return 'Kata sandi baru minimal 8 karakter.';
        return '';
      },
      new_password_confirmation: () => {
        if (!changingPassword) return '';
        if (!form.new_password_confirmation) return 'Konfirmasi kata sandi baru wajib diisi.';
        if (form.new_password_confirmation !== form.new_password) return 'Konfirmasi kata sandi baru tidak cocok.';
        return '';
      },
    });

    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    setFieldErrors({});
    try {
      await authService.updateMe(form);
      await refreshUser();
      setForm((f) => ({ ...f, current_password: '', new_password: '', new_password_confirmation: '' }));
      setFeedback('Profil akun berhasil diperbarui.');
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {user?.role === 'admin' ? 'Profil Akun Administrator' : 'Profil Akun'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">Perbarui nama, nomor telepon, atau kata sandi akun Anda.</p>
      </div>

      {error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-8">
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="acc-email" className="block text-sm font-semibold text-slate-800">Email</label>
              <input id="acc-email" disabled value={user?.email || ''} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-600" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-name" className="block text-sm font-semibold text-slate-800">Nama Lengkap</label>
                <input
                  id="acc-name"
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
                <label htmlFor="acc-phone" className="block text-sm font-semibold text-slate-800">
                  {user?.role === 'admin' ? 'Nomor Telepon / WhatsApp Pribadi' : 'Nomor Telepon / WhatsApp'}
                </label>
                <input
                  id="acc-phone"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'phone'))}
                  value={form.phone}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, phone: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'phone'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'phone')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'phone')} />
                {user?.role === 'admin' ? (
                  <p className="mt-1 text-xs text-slate-500">
                    Kontak pribadi akun ini. Nomor WhatsApp tujuan calon siswa PPDB diatur di{' '}
                    <Link to="/admin/pengaturan" className="font-semibold text-sky-700 hover:underline">
                      Pengaturan Admin
                    </Link>
                    .
                  </p>
                ) : null}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <p className="text-sm font-bold text-slate-900">Ubah Kata Sandi (Opsional)</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="acc-current-password" className="block text-xs font-semibold text-slate-700">
                    Kata Sandi Saat Ini
                  </label>
                  <input
                    id="acc-current-password"
                    type="password"
                    placeholder="Masukkan kata sandi saat ini"
                    aria-invalid={Boolean(getFieldError(fieldErrors, 'current_password'))}
                    value={form.current_password}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, current_password: e.target.value }));
                      setFieldErrors((prev) => withoutFieldError(prev, 'current_password'));
                    }}
                    className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'current_password')))}`}
                  />
                  <FieldError message={getFieldError(fieldErrors, 'current_password')} />
                </div>
                <div>
                  <label htmlFor="acc-new-password" className="block text-xs font-semibold text-slate-700">
                    Kata Sandi Baru
                  </label>
                  <input
                    id="acc-new-password"
                    type="password"
                    placeholder="Minimal 8 karakter"
                    aria-invalid={Boolean(getFieldError(fieldErrors, 'new_password'))}
                    value={form.new_password}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, new_password: e.target.value }));
                      setFieldErrors((prev) => withoutFieldError(prev, 'new_password'));
                    }}
                    className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'new_password')))}`}
                  />
                  <FieldError message={getFieldError(fieldErrors, 'new_password')} />
                </div>
                <div>
                  <label htmlFor="acc-new-password-confirm" className="block text-xs font-semibold text-slate-700">
                    Ulangi Kata Sandi Baru
                  </label>
                  <input
                    id="acc-new-password-confirm"
                    type="password"
                    placeholder="Ketik ulang kata sandi baru"
                    aria-invalid={Boolean(getFieldError(fieldErrors, 'new_password_confirmation'))}
                    value={form.new_password_confirmation}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, new_password_confirmation: e.target.value }));
                      setFieldErrors((prev) => withoutFieldError(prev, 'new_password_confirmation'));
                    }}
                    className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'new_password_confirmation')))}`}
                  />
                  <FieldError message={getFieldError(fieldErrors, 'new_password_confirmation')} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="min-h-11 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60">
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 lg:col-span-4">
          <h2 className="text-base font-bold text-slate-900">Ringkasan Keamanan Akun</h2>
          <dl className="divide-y divide-slate-100 text-xs">
            <div className="flex justify-between gap-2 py-2.5">
              <dt className="text-slate-500">Peran Akun</dt>
              <dd className="font-semibold text-slate-900">{roleLabel}</dd>
            </div>
            <div className="flex justify-between gap-2 py-2.5">
              <dt className="text-slate-500">Email Terdaftar</dt>
              <dd className="break-all font-medium text-slate-800">{user?.email}</dd>
            </div>
            <div className="flex justify-between gap-2 py-2.5">
              <dt className="text-slate-500">Status</dt>
              <dd className="font-semibold text-emerald-800">Aktif</dd>
            </div>
          </dl>
          {user?.role === 'admin' ? (
            <div className="space-y-2 rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
              <p>
                Jaga kerahasiaan kata sandi akun Administrator. Untuk mengubah nomor WhatsApp tujuan calon siswa PPDB atau menambah akun admin baru, buka menu Pengaturan Admin.
              </p>
              <Link
                to="/admin/pengaturan"
                className="inline-flex min-h-9 items-center rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
              >
                Buka Pengaturan Admin
              </Link>
            </div>
          ) : (
            <p className="rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
              Gunakan nomor WhatsApp aktif agar panitia PPDB dan sistem komunikasi sekolah dapat menghubungi Anda dengan mudah.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
