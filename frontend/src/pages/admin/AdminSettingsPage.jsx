import { useEffect, useState } from 'react';
import { ExternalLink, MessageCircle, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { adminService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import {
  ConfirmModal,
  ErrorState,
  FeedbackBanner,
  FieldError,
  LoadingState,
  StatusBadge,
} from '../../components/common/UI';
import {
  getFieldError,
  inputBorderClass,
  isValidEmail,
  validateRules,
  withoutFieldError,
} from '../../utils/formValidation';
import { normalizeWhatsAppNumber } from '../../utils/whatsapp';

const INITIAL_ADMIN_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
};

export function AdminSettingsPage() {
  const { user: currentUser } = useAuth();
  const [targets, setTargets] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [waSaving, setWaSaving] = useState(false);
  const [waErrors, setWaErrors] = useState({});

  const [adminForm, setAdminForm] = useState(INITIAL_ADMIN_FORM);
  const [adminErrors, setAdminErrors] = useState({});
  const [adminSaving, setAdminSaving] = useState(false);

  const [busyAdminId, setBusyAdminId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getSettings();
      setTargets((data.whatsapp_targets || []).map((item) => ({ ...item, phone: item.phone || '' })));
      setAdmins(data.admins || []);
    } catch {
      setError('Gagal memuat pengaturan admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveWhatsapp = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const localErrors = {};
    targets.forEach((item, index) => {
      const cleaned = (item.phone || '').trim();
      const digits = cleaned.replace(/\D+/g, '');
      if (!cleaned) {
        localErrors[`targets.${index}.phone`] = `Nomor WhatsApp ${item.school_level} wajib diisi.`;
      } else if (digits.length < 8) {
        localErrors[`targets.${index}.phone`] = `Nomor WhatsApp ${item.school_level} minimal 8 digit angka.`;
      } else if (!/^[0-9+\-\s()]+$/.test(cleaned)) {
        localErrors[`targets.${index}.phone`] = 'Gunakan format angka, +, -, atau spasi yang valid.';
      }
    });

    if (Object.keys(localErrors).length > 0) {
      setWaErrors(localErrors);
      return;
    }

    setWaErrors({});
    setWaSaving(true);
    try {
      const res = await adminService.updateWhatsappSettings(
        targets.map((item) => ({ id: item.id, phone: item.phone.trim() })),
      );
      if (res.data?.whatsapp_targets) {
        setTargets(res.data.whatsapp_targets.map((item) => ({ ...item, phone: item.phone || '' })));
      }
      setFeedback(res.message || 'Nomor WhatsApp tujuan PPDB berhasil diperbarui.');
    } catch (err) {
      const serverFieldErrors = extractFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setWaErrors(serverFieldErrors);
      } else {
        setError(extractErrorMessage(err));
      }
    } finally {
      setWaSaving(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      name: () => {
        if (!adminForm.name.trim()) return 'Nama lengkap administrator wajib diisi.';
        if (adminForm.name.trim().length < 3) return 'Nama lengkap minimal 3 karakter.';
        return '';
      },
      email: () => {
        if (!adminForm.email.trim()) return 'Email administrator wajib diisi.';
        if (!isValidEmail(adminForm.email)) return 'Format email tidak valid.';
        return '';
      },
      phone: () => {
        const trimmed = adminForm.phone.trim();
        if (trimmed && trimmed.length < 8) return 'Nomor WhatsApp minimal 8 karakter.';
        return '';
      },
      password: () => {
        if (!adminForm.password) return 'Kata sandi wajib diisi.';
        if (adminForm.password.length < 8) return 'Kata sandi minimal 8 karakter.';
        return '';
      },
      password_confirmation: () => {
        if (!adminForm.password_confirmation) return 'Konfirmasi kata sandi wajib diisi.';
        if (adminForm.password_confirmation !== adminForm.password) return 'Konfirmasi kata sandi tidak cocok.';
        return '';
      },
    });

    if (!valid) {
      setAdminErrors(errors);
      return;
    }

    setAdminErrors({});
    setAdminSaving(true);
    try {
      const res = await adminService.createAdminAccount(adminForm);
      setAdminForm(INITIAL_ADMIN_FORM);
      setFeedback(res.message || 'Akun administrator baru berhasil ditambahkan.');
      await loadSettings();
    } catch (err) {
      const serverFieldErrors = extractFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setAdminErrors(serverFieldErrors);
      } else {
        setError(extractErrorMessage(err));
      }
    } finally {
      setAdminSaving(false);
    }
  };

  const handleToggleAdmin = async (target) => {
    setError('');
    setFeedback('');
    setBusyAdminId(target.id);
    try {
      const res = await adminService.updateAdminAccount(target.id, { is_active: !target.is_active });
      setFeedback(res.message || 'Status akun administrator diperbarui.');
      await loadSettings();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusyAdminId(null);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!confirmDelete) return;
    setError('');
    setFeedback('');
    setBusyAdminId(confirmDelete.id);
    try {
      const res = await adminService.deleteAdminAccount(confirmDelete.id);
      setConfirmDelete(null);
      setFeedback(res.message || 'Akun administrator berhasil dihapus.');
      await loadSettings();
    } catch (err) {
      setConfirmDelete(null);
      setError(extractErrorMessage(err));
    } finally {
      setBusyAdminId(null);
    }
  };

  if (loading) return <LoadingState message="Memuat pengaturan admin..." />;
  if (error && targets.length === 0 && admins.length === 0) {
    return <ErrorState message={error} onRetry={loadSettings} />;
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Pengaturan Admin</h1>
        <p className="mt-1 text-sm text-slate-600">
          Atur nomor WhatsApp tujuan pengingat PPDB calon siswa serta kelola akun administrator BI ONE.
        </p>
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 xl:col-span-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Nomor WhatsApp Tujuan Calon Siswa PPDB</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Nomor ini langsung digunakan saat calon siswa menekan tombol <strong>Kirim via WhatsApp</strong> dan ditampilkan di halaman Kontak sesuai unit SMP/SMK.
              </p>
            </div>
          </div>

          <form noValidate onSubmit={handleSaveWhatsapp} className="space-y-4">
            {targets.map((item, idx) => {
              const fieldKey = `targets.${idx}.phone`;
              const errMsg = getFieldError(waErrors, fieldKey);
              const normalized = normalizeWhatsAppNumber(item.phone);
              return (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={`wa-target-${item.id}`} className="text-sm font-bold text-slate-900">
                      Unit {item.school_level} — {item.school_name}
                    </label>
                    {normalized ? (
                      <a
                        href={`https://wa.me/${normalized}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        Tes wa.me/{normalized}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                  <input
                    id={`wa-target-${item.id}`}
                    type="tel"
                    placeholder="Contoh: 0857-8085-0310 atau 6285780850310"
                    aria-invalid={Boolean(errMsg)}
                    value={item.phone}
                    onChange={(e) => {
                      const next = e.target.value;
                      setTargets((prev) => prev.map((t, i) => (i === idx ? { ...t, phone: next } : t)));
                      setWaErrors((prev) => withoutFieldError(prev, fieldKey));
                    }}
                    className={`min-h-11 w-full rounded-xl border bg-white px-3.5 text-sm ${inputBorderClass(Boolean(errMsg))}`}
                  />
                  <FieldError message={errMsg} />
                </div>
              );
            })}

            <button
              type="submit"
              disabled={waSaving}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {waSaving ? 'Menyimpan...' : 'Simpan Nomor WhatsApp PPDB'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 xl:col-span-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-800">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Tambah Akun Administrator</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Tambahkan akun admin baru untuk membantu verifikasi berkas PPDB dan pengelolaan konten portal sekolah.
              </p>
            </div>
          </div>

          <form noValidate onSubmit={handleCreateAdmin} className="space-y-3">
            <div>
              <label htmlFor="new-admin-name" className="block text-xs font-semibold text-slate-800">Nama Lengkap</label>
              <input
                id="new-admin-name"
                placeholder="Nama lengkap administrator"
                aria-invalid={Boolean(getFieldError(adminErrors, 'name'))}
                value={adminForm.name}
                onChange={(e) => {
                  setAdminForm((f) => ({ ...f, name: e.target.value }));
                  setAdminErrors((prev) => withoutFieldError(prev, 'name'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(adminErrors, 'name')))}`}
              />
              <FieldError message={getFieldError(adminErrors, 'name')} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="new-admin-email" className="block text-xs font-semibold text-slate-800">Email Login</label>
                <input
                  id="new-admin-email"
                  type="email"
                  placeholder="admin2@binaikhwani.sch.id"
                  aria-invalid={Boolean(getFieldError(adminErrors, 'email'))}
                  value={adminForm.email}
                  onChange={(e) => {
                    setAdminForm((f) => ({ ...f, email: e.target.value }));
                    setAdminErrors((prev) => withoutFieldError(prev, 'email'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(adminErrors, 'email')))}`}
                />
                <FieldError message={getFieldError(adminErrors, 'email')} />
              </div>

              <div>
                <label htmlFor="new-admin-phone" className="block text-xs font-semibold text-slate-800">No. WhatsApp (Opsional)</label>
                <input
                  id="new-admin-phone"
                  type="tel"
                  placeholder="08xx-xxxx-xxxx"
                  aria-invalid={Boolean(getFieldError(adminErrors, 'phone'))}
                  value={adminForm.phone}
                  onChange={(e) => {
                    setAdminForm((f) => ({ ...f, phone: e.target.value }));
                    setAdminErrors((prev) => withoutFieldError(prev, 'phone'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(adminErrors, 'phone')))}`}
                />
                <FieldError message={getFieldError(adminErrors, 'phone')} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="new-admin-password" className="block text-xs font-semibold text-slate-800">Kata Sandi</label>
                <input
                  id="new-admin-password"
                  type="password"
                  placeholder="Minimal 8 karakter"
                  aria-invalid={Boolean(getFieldError(adminErrors, 'password'))}
                  value={adminForm.password}
                  onChange={(e) => {
                    setAdminForm((f) => ({ ...f, password: e.target.value }));
                    setAdminErrors((prev) => withoutFieldError(prev, 'password'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(adminErrors, 'password')))}`}
                />
                <FieldError message={getFieldError(adminErrors, 'password')} />
              </div>

              <div>
                <label htmlFor="new-admin-password-confirm" className="block text-xs font-semibold text-slate-800">Ulangi Kata Sandi</label>
                <input
                  id="new-admin-password-confirm"
                  type="password"
                  placeholder="Ketik ulang kata sandi"
                  aria-invalid={Boolean(getFieldError(adminErrors, 'password_confirmation'))}
                  value={adminForm.password_confirmation}
                  onChange={(e) => {
                    setAdminForm((f) => ({ ...f, password_confirmation: e.target.value }));
                    setAdminErrors((prev) => withoutFieldError(prev, 'password_confirmation'));
                  }}
                  className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(adminErrors, 'password_confirmation')))}`}
                />
                <FieldError message={getFieldError(adminErrors, 'password_confirmation')} />
              </div>
            </div>

            <button
              type="submit"
              disabled={adminSaving}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {adminSaving ? 'Menambahkan...' : 'Tambah Akun Admin'}
            </button>
          </form>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-sky-700" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Daftar Akun Administrator ({admins.length})</h2>
          </div>
          <p className="text-xs text-slate-500">Akun yang sedang aktif login tidak dapat dinonaktifkan atau dihapus.</p>
        </div>

        <div className="divide-y divide-slate-100">
          {admins.map((adm) => {
            const isSelf = String(adm.id) === String(currentUser?.id);
            const busy = busyAdminId === adm.id;
            return (
              <div key={adm.id} className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{adm.name}</p>
                    {isSelf ? (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                        Akun Anda
                      </span>
                    ) : null}
                    <StatusBadge status={adm.is_active ? 'active' : 'inactive'} />
                  </div>
                  <p className="mt-0.5 break-all text-xs text-slate-600">
                    {adm.email} {adm.phone ? `• ${adm.phone}` : ''}
                  </p>
                </div>

                {!isSelf ? (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleAdmin(adm)}
                      className="min-h-9 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                    >
                      {adm.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmDelete(adm)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title="Hapus Akun Administrator?"
        message={confirmDelete ? `Akun "${confirmDelete.name}" (${confirmDelete.email}) akan dihapus permanen dan tidak bisa masuk lagi.` : ''}
        confirmLabel="Ya, Hapus Akun"
        danger
        onConfirm={handleDeleteAdmin}
        onCancel={() => setConfirmDelete(null)}
        loading={Boolean(busyAdminId)}
      />
    </div>
  );
}
