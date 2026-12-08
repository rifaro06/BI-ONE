import { useEffect, useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { adminService } from '../../services/api';
import { extractErrorMessage } from '../../services/apiClient';
import { ConfirmModal, ErrorState, LoadingState, StatusBadge } from '../../components/common/UI';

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
  const [error, setError] = useState('');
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
      {feedback ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">{feedback}</div> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <UserPlus className="h-5 w-5 text-sky-700" />
            Tambah Guru Baru
          </h2>
          <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nama lengkap & gelar" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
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
          <input required value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} placeholder="Jabatan (mis. Guru Matematika)" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
          <input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Bidang ajar" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
          <input value={form.education} onChange={(e) => setForm((f) => ({ ...f, education: e.target.value }))} placeholder="Pendidikan terakhir" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />

          <label className="flex items-center gap-2 pt-2 text-xs font-semibold text-slate-800">
            <input type="checkbox" checked={form.create_account} onChange={(e) => setForm((f) => ({ ...f, create_account: e.target.checked }))} />
            Sekaligus buat akun login Guru
          </label>
          {form.create_account ? (
            <div className="space-y-2 rounded-xl bg-slate-50 p-3">
              <input type="email" required value={form.account_email} onChange={(e) => setForm((f) => ({ ...f, account_email: e.target.value }))} placeholder="Email akun guru" className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs" />
              <input type="password" value={form.account_password} onChange={(e) => setForm((f) => ({ ...f, account_password: e.target.value }))} placeholder="Password (kosongkan untuk acak otomatis)" className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs" />
            </div>
          ) : null}

          <button type="submit" className="min-h-11 w-full rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800">
            Simpan Data Guru
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">Daftar Guru ({teachers.length})</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {teachers.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-600">{t.position} • Unit {t.unit_scope} {t.user?.email ? `• Akun: ${t.user.email}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={t.status} />
                  <button type="button" onClick={() => setConfirmTarget(t)} aria-label={`Hapus ${t.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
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
