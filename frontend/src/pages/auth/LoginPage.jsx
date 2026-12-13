import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LogIn } from 'lucide-react';
import { dashboardPathForRole, useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { FieldError } from '../../components/common/UI';
import { getFieldError, inputBorderClass, isValidEmail, validateRules, withoutFieldError } from '../../utils/formValidation';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { valid, errors } = validateRules({
      email: () => {
        if (!form.email.trim()) return 'Alamat email wajib diisi.';
        if (!isValidEmail(form.email)) return 'Format alamat email tidak valid.';
        return '';
      },
      password: () => (!form.password ? 'Kata sandi wajib diisi.' : ''),
    });

    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate(dashboardPathForRole(user.role), { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Email atau kata sandi tidak sesuai.'));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-sky-800 p-8 text-white lg:col-span-5">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-sky-100 hover:text-white">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Beranda
            </Link>
            <h1 className="mt-6 text-2xl font-extrabold">Portal Terpadu BI ONE</h1>
            <p className="mt-2 text-sm leading-relaxed text-sky-100">
              Masuk sesuai akun Anda untuk mengakses dashboard Calon Siswa PPDB, Dewan Guru, atau Administrator SMP &amp; SMK Bina Ikhwani Bogor.
            </p>
          </div>
          <p className="mt-8 text-xs text-sky-200">
            Calon siswa baru yang belum memiliki akun dapat melakukan registrasi mandiri terlebih dahulu.
          </p>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <h2 className="text-2xl font-bold text-slate-900">Masuk ke Akun</h2>
          <p className="mt-1 text-sm text-slate-600">Gunakan email dan kata sandi terdaftar.</p>

          {error ? (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          ) : null}

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-800">
                Alamat Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'email'))}
                value={form.email}
                onChange={(e) => {
                  setForm((f) => ({ ...f, email: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'email'));
                }}
                placeholder="nama@email.com"
                className={`mt-1.5 min-h-11 w-full rounded-xl border px-3.5 text-sm text-slate-900 ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'email')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'email')} />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-slate-800">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-invalid={Boolean(getFieldError(fieldErrors, 'password'))}
                  value={form.password}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, password: e.target.value }));
                    setFieldErrors((prev) => withoutFieldError(prev, 'password'));
                  }}
                  placeholder="Masukkan kata sandi"
                  className={`min-h-11 w-full rounded-xl border pl-3.5 pr-11 text-sm text-slate-900 ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'password')))}`}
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

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Memeriksa Akun...' : 'Masuk ke Portal'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Calon peserta didik baru?{' '}
            <Link to="/daftar" className="font-semibold text-emerald-700 hover:underline">
              Registrasi Akun PPDB
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
