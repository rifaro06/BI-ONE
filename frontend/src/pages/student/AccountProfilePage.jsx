import { useState } from 'react';
import { authService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { FieldError } from '../../components/common/UI';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const changingPassword = Boolean(form.new_password || form.new_password_confirmation || form.current_password);
    const { valid, errors } = validateRules({
      name: () => (!form.name.trim() ? 'Nama lengkap wajib diisi.' : ''),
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
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Profil Akun</h1>
      <p className="mt-1 text-sm text-slate-600">Perbarui nama, nomor telepon, atau kata sandi akun Anda.</p>

      {error ? <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div> : null}
      {feedback ? <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{feedback}</div> : null}

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="acc-email" className="block text-sm font-semibold text-slate-800">Email</label>
          <input id="acc-email" disabled value={user?.email || ''} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-600" />
        </div>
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
          <label htmlFor="acc-phone" className="block text-sm font-semibold text-slate-800">Nomor Telepon / WhatsApp</label>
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
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="text-sm font-bold text-slate-900">Ubah Kata Sandi (Opsional)</p>
          <div className="mt-3 space-y-3">
            <div>
              <input
                type="password"
                placeholder="Kata sandi saat ini"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'current_password'))}
                value={form.current_password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, current_password: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'current_password'));
                }}
                className={`min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'current_password')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'current_password')} />
            </div>
            <div>
              <input
                type="password"
                placeholder="Kata sandi baru (min. 8 karakter)"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'new_password'))}
                value={form.new_password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, new_password: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'new_password'));
                }}
                className={`min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'new_password')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'new_password')} />
            </div>
            <div>
              <input
                type="password"
                placeholder="Ulangi kata sandi baru"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'new_password_confirmation'))}
                value={form.new_password_confirmation}
                onChange={(e) => {
                  setForm((f) => ({ ...f, new_password_confirmation: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'new_password_confirmation'));
                }}
                className={`min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'new_password_confirmation')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'new_password_confirmation')} />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="min-h-11 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60">
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </form>
    </div>
  );
}
