import { useState } from 'react';
import { authService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../services/apiClient';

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
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      await authService.updateMe(form);
      await refreshUser();
      setForm((f) => ({ ...f, current_password: '', new_password: '', new_password_confirmation: '' }));
      setFeedback('Profil akun berhasil diperbarui.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Profil Akun</h1>
      <p className="mt-1 text-sm text-slate-600">Perbarui nama, nomor telepon, atau kata sandi akun Anda.</p>

      {error ? <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div> : null}
      {feedback ? <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{feedback}</div> : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="acc-email" className="block text-sm font-semibold text-slate-800">Email</label>
          <input id="acc-email" disabled value={user?.email || ''} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-600" />
        </div>
        <div>
          <label htmlFor="acc-name" className="block text-sm font-semibold text-slate-800">Nama Lengkap</label>
          <input id="acc-name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
        </div>
        <div>
          <label htmlFor="acc-phone" className="block text-sm font-semibold text-slate-800">Nomor Telepon / WhatsApp</label>
          <input id="acc-phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="text-sm font-bold text-slate-900">Ubah Kata Sandi (Opsional)</p>
          <div className="mt-3 space-y-3">
            <input type="password" placeholder="Kata sandi saat ini" value={form.current_password} onChange={(e) => setForm((f) => ({ ...f, current_password: e.target.value }))} className="min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            <input type="password" placeholder="Kata sandi baru (min. 8 karakter)" value={form.new_password} onChange={(e) => setForm((f) => ({ ...f, new_password: e.target.value }))} className="min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            <input type="password" placeholder="Ulangi kata sandi baru" value={form.new_password_confirmation} onChange={(e) => setForm((f) => ({ ...f, new_password_confirmation: e.target.value }))} className="min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
        </div>

        <button type="submit" disabled={saving} className="min-h-11 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60">
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </form>
    </div>
  );
}
