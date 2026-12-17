import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { FieldError } from '../../components/common/UI';
import {
  getFieldError,
  inputBorderClass,
  isValidEmail,
  sanitizePhoneInput,
  validatePhoneNumber,
  validateRules,
  withoutFieldError,
} from '../../utils/formValidation';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { valid, errors } = validateRules({
      name: () => (!form.name.trim() ? 'Nama lengkap calon siswa wajib diisi.' : ''),
      email: () => {
        if (!form.email.trim()) return 'Alamat email wajib diisi.';
        if (!isValidEmail(form.email)) return 'Format alamat email tidak valid.';
        return '';
      },
      phone: () =>
        validatePhoneNumber(form.phone, {
          required: true,
          label: 'Nomor WhatsApp',
          requiredMessage: 'Nomor WhatsApp aktif wajib diisi.',
        }),
      password: () => {
        if (!form.password) return 'Kata sandi wajib diisi.';
        if (form.password.length < 8) return 'Kata sandi minimal 8 karakter.';
        return '';
      },
      password_confirmation: () => {
        if (!form.password_confirmation) return 'Konfirmasi kata sandi wajib diisi.';
        if (form.password_confirmation !== form.password) return 'Konfirmasi kata sandi tidak cocok.';
        return '';
      },
    });

    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    try {
      await register(form);
      navigate('/siswa/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Registrasi gagal. Periksa kembali isian Anda.'));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-emerald-800 p-8 text-white lg:col-span-5">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-100 hover:text-white">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Beranda
            </Link>
            <h1 className="mt-6 text-2xl font-extrabold">Registrasi Akun PPDB</h1>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100">
              Buat akun calon peserta didik untuk mendaftar jenjang SMP atau SMK Bina Ikhwani Bogor.
            </p>
            <ul className="mt-6 space-y-2.5 text-xs text-emerald-50">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" /> Simpan draf formulir sebelum kirim final</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" /> Unggah berkas persyaratan secara privat</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" /> Pantau status &amp; riwayat verifikasi panitia</li>
            </ul>
          </div>
          <p className="mt-8 text-xs text-emerald-200">
            Akun admin dan guru disiapkan oleh administrator sekolah.
          </p>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <h2 className="text-2xl font-bold text-slate-900">Buat Akun Calon Siswa</h2>
          <p className="mt-1 text-sm text-slate-600">Gunakan email aktif yang mudah diakses.</p>

          {error ? (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          ) : null}

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold text-slate-800">Nama Lengkap Calon Siswa</label>
              <input
                id="reg-name"
                type="text"
                placeholder="Contoh: Ahmad Fauzan"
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="block text-sm font-semibold text-slate-800">Email Aktif</label>
                <input
                  id="reg-email"
                  type="email"
                  placeholder="nama@email.com"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'email'))}
                  value={form.email}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, email: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'email'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'email')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'email')} />
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-semibold text-slate-800">No. WhatsApp Aktif</label>
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={16}
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'phone'))}
                  value={form.phone}
                  onChange={(e) => {
                    const clean = sanitizePhoneInput(e.target.value, { maxLength: 16 });
                    setForm((f) => ({ ...f, phone: clean }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'phone'));
                  }}
                  placeholder="0812xxxxxxxx"
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'phone')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'phone')} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-pass" className="block text-sm font-semibold text-slate-800">Kata Sandi (Min. 8 Karakter)</label>
                <div className="relative mt-1">
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    aria-invalid={Boolean(getFieldError(fieldErrors, 'password'))}
                    value={form.password}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, password: e.target.value }));
                      setFieldErrors((prev) => withoutFieldError(prev, 'password'));
                    }}
                    className={`min-h-11 w-full rounded-xl border pl-3.5 pr-11 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'password')))}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                <FieldError message={getFieldError(fieldErrors, 'password')} />
              </div>
              <div>
                <label htmlFor="reg-pass-conf" className="block text-sm font-semibold text-slate-800">Konfirmasi Kata Sandi</label>
                <input
                  id="reg-pass-conf"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'password_confirmation'))}
                  value={form.password_confirmation}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, password_confirmation: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'password_confirmation'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'password_confirmation')))}`}
                />
                <FieldError message={getFieldError(fieldErrors, 'password_confirmation')} />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Membuat Akun...' : 'Daftar & Lanjut ke Portal PPDB'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun?{' '}
            <Link to="/masuk" className="font-semibold text-sky-700 hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
