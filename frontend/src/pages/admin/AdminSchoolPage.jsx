import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/api';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { ConfirmModal, ErrorState, FeedbackBanner, FieldError, LoadingState } from '../../components/common/UI';
import { getFieldError, inputBorderClass, isValidEmail, validateRules, withoutFieldError } from '../../utils/formValidation';

export function AdminSchoolPage() {
  const [profiles, setProfiles] = useState([]);
  const [majors, setMajors] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [majorForm, setMajorForm] = useState({ code: '', name: '', description: '', career_prospects: '' });
  const [facForm, setFacForm] = useState({ name: '', category: 'Akademik', description: '', school_profile_id: '' });
  const [facImage, setFacImage] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfileId, setSavingProfileId] = useState(null);
  const [submittingMajor, setSubmittingMajor] = useState(false);
  const [submittingFac, setSubmittingFac] = useState(false);
  const [error, setError] = useState('');
  const [profileErrors, setProfileErrors] = useState({});
  const [majorErrors, setMajorErrors] = useState({});
  const [facErrors, setFacErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, m, f] = await Promise.all([
        adminService.getSchoolProfiles(),
        adminService.getMajors(),
        adminService.getFacilities(),
      ]);
      setProfiles(p);
      setMajors(m);
      setFacilities(f);
    } catch {
      setError('Gagal memuat pengelolaan profil sekolah.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveProfile = async (profile) => {
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      school_name: () => (!profile.school_name?.trim() ? 'Nama sekolah wajib diisi.' : ''),
      email: () =>
        profile.email?.trim() && !isValidEmail(profile.email) ? 'Format email tidak valid.' : '',
    });

    if (!valid) {
      setProfileErrors((prev) => ({ ...prev, [profile.id]: errors }));
      return;
    }

    setProfileErrors((prev) => ({ ...prev, [profile.id]: {} }));
    setSavingProfileId(profile.id);
    try {
      const res = await adminService.updateSchoolProfile(profile.id, profile);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setProfileErrors((prev) => ({ ...prev, [profile.id]: extractFieldErrors(err) }));
    } finally {
      setSavingProfileId(null);
    }
  };

  const addMajor = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      code: () => (!majorForm.code.trim() ? 'Kode jurusan wajib diisi.' : ''),
      name: () => (!majorForm.name.trim() ? 'Nama kompetensi keahlian wajib diisi.' : ''),
    });

    if (!valid) {
      setMajorErrors(errors);
      return;
    }

    setMajorErrors({});
    setSubmittingMajor(true);
    try {
      const res = await adminService.createMajor(majorForm);
      setMajorForm({ code: '', name: '', description: '', career_prospects: '' });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setMajorErrors(extractFieldErrors(err));
    } finally {
      setSubmittingMajor(false);
    }
  };

  const addFacility = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const { valid, errors } = validateRules({
      name: () => (!facForm.name.trim() ? 'Nama fasilitas wajib diisi.' : ''),
      category: () => (!facForm.category.trim() ? 'Kategori fasilitas wajib diisi.' : ''),
    });

    if (!valid) {
      setFacErrors(errors);
      return;
    }

    setFacErrors({});
    setSubmittingFac(true);
    try {
      const fd = new FormData();
      fd.append('name', facForm.name);
      fd.append('category', facForm.category);
      fd.append('description', facForm.description);
      if (facForm.school_profile_id) fd.append('school_profile_id', facForm.school_profile_id);
      if (facImage) fd.append('image', facImage);
      const res = await adminService.createFacility(fd);
      setFacForm({ name: '', category: 'Akademik', description: '', school_profile_id: '' });
      setFacImage(null);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setFacErrors(extractFieldErrors(err));
    } finally {
      setSubmittingFac(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    try {
      if (confirmTarget.kind === 'major') await adminService.deleteMajor(confirmTarget.id);
      if (confirmTarget.kind === 'facility') await adminService.deleteFacility(confirmTarget.id);
      setConfirmTarget(null);
      setFeedback('Data berhasil dihapus.');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
      setConfirmTarget(null);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Profil SMP/SMK, Jurusan &amp; Fasilitas</h1>
        <p className="mt-1 text-sm text-slate-600">Perbarui profil resmi SMP &amp; SMK setelah verifikasi dari pihak sekolah.</p>
      </div>

      {error ? <ErrorState message={error} /> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid gap-6 lg:grid-cols-2">
        {profiles.map((p, idx) => {
          const pErr = profileErrors[p.id] || {};
          const clearProfileErr = (field) =>
            setProfileErrors((prev) => ({ ...prev, [p.id]: withoutFieldError(prev[p.id], field) }));

          return (
          <section key={p.id} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Profil {p.school_level}</h2>
            <div>
              <input
                aria-invalid={Boolean(getFieldError(pErr, 'school_name'))}
                value={p.school_name}
                onChange={(e) => {
                  setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, school_name: e.target.value } : x));
                  clearProfileErr('school_name');
                }}
                placeholder="Nama Sekolah"
                className={`min-h-10 w-full rounded-xl border px-3 text-sm font-semibold ${inputBorderClass(Boolean(getFieldError(pErr, 'school_name')))}`}
              />
              <FieldError message={getFieldError(pErr, 'school_name')} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`npsn-${p.id}`} className="block text-xs font-semibold text-slate-700">NPSN</label>
                <input id={`npsn-${p.id}`} value={p.npsn || ''} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, npsn: e.target.value } : x))} placeholder="NPSN" className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
              </div>
              <div>
                <label htmlFor={`principal-${p.id}`} className="block text-xs font-semibold text-slate-700">Kepala Sekolah</label>
                <input id={`principal-${p.id}`} value={p.principal_name || ''} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, principal_name: e.target.value } : x))} placeholder="Kepala Sekolah" className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
              </div>
              <div>
                <label htmlFor={`phone-${p.id}`} className="block text-xs font-semibold text-slate-700">No. WhatsApp Admin PPDB / Telepon</label>
                <input id={`phone-${p.id}`} value={p.phone || ''} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, phone: e.target.value } : x))} placeholder="08xx-xxxx-xxxx" className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
                <p className="mt-1 text-[11px] text-slate-500">Digunakan sebagai tujuan pengingat WhatsApp PPDB &amp; halaman Kontak.</p>
              </div>
              <div>
                <label htmlFor={`email-${p.id}`} className="block text-xs font-semibold text-slate-700">Email Resmi Unit</label>
                <input
                  id={`email-${p.id}`}
                  type="email"
                  aria-invalid={Boolean(getFieldError(pErr, 'email'))}
                  value={p.email || ''}
                  onChange={(e) => {
                    setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, email: e.target.value } : x));
                    clearProfileErr('email');
                  }}
                  placeholder="Email"
                  className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(pErr, 'email')))}`}
                />
                <FieldError message={getFieldError(pErr, 'email')} />
              </div>
            </div>
            <textarea rows={2} value={p.vision || ''} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, vision: e.target.value } : x))} placeholder="Visi" className="w-full rounded-xl border border-slate-300 p-2.5 text-xs" />
            <textarea rows={3} value={p.mission || ''} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, mission: e.target.value } : x))} placeholder="Misi (pisahkan per baris)" className="w-full rounded-xl border border-slate-300 p-2.5 text-xs" />
            <select value={p.verification_status} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, verification_status: e.target.value } : x))} className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
              <option value="needs_confirmation">Status: Perlu Konfirmasi</option>
              <option value="verified">Status: Terverifikasi Resmi</option>
            </select>
            <button
              type="button"
              disabled={savingProfileId === p.id}
              onClick={() => saveProfile(p)}
              className="min-h-11 rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] disabled:opacity-60"
            >
              {savingProfileId === p.id ? 'Menyimpan...' : `Simpan Profil ${p.school_level}`}
            </button>
          </section>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Program Keahlian SMK</h2>
          <form noValidate onSubmit={addMajor} className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div>
                <input
                  aria-invalid={Boolean(getFieldError(majorErrors, 'code'))}
                  value={majorForm.code}
                  onChange={(e) => {
                    setMajorForm((f) => ({ ...f, code: e.target.value }));
                    setMajorErrors((prev) => withoutFieldError(prev, 'code'));
                  }}
                  placeholder="Kode (TKJ/BDP)"
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(majorErrors, 'code')))}`}
                />
                <FieldError message={getFieldError(majorErrors, 'code')} />
              </div>
              <div className="sm:col-span-2">
                <input
                  aria-invalid={Boolean(getFieldError(majorErrors, 'name'))}
                  value={majorForm.name}
                  onChange={(e) => {
                    setMajorForm((f) => ({ ...f, name: e.target.value }));
                    setMajorErrors((prev) => withoutFieldError(prev, 'name'));
                  }}
                  placeholder="Nama Kompetensi Keahlian"
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(majorErrors, 'name')))}`}
                />
                <FieldError message={getFieldError(majorErrors, 'name')} />
              </div>
            </div>
            <input value={majorForm.description} onChange={(e) => setMajorForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi singkat" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
            <button
              type="submit"
              disabled={submittingMajor}
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              {submittingMajor ? 'Menyimpan...' : 'Tambah Jurusan SMK'}
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {majors.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-bold text-slate-900">{m.name} ({m.code})</p>
                  <p className="text-xs text-slate-600">{m.description}</p>
                </div>
                <button type="button" onClick={() => setConfirmTarget({ kind: 'major', id: m.id, name: m.name })} aria-label={`Hapus ${m.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Fasilitas Sekolah</h2>
          <form noValidate onSubmit={addFacility} className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <input
                  aria-invalid={Boolean(getFieldError(facErrors, 'name'))}
                  value={facForm.name}
                  onChange={(e) => {
                    setFacForm((f) => ({ ...f, name: e.target.value }));
                    setFacErrors((prev) => withoutFieldError(prev, 'name'));
                  }}
                  placeholder="Nama Fasilitas"
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(facErrors, 'name')))}`}
                />
                <FieldError message={getFieldError(facErrors, 'name')} />
              </div>
              <div>
                <input
                  aria-invalid={Boolean(getFieldError(facErrors, 'category'))}
                  value={facForm.category}
                  onChange={(e) => {
                    setFacForm((f) => ({ ...f, category: e.target.value }));
                    setFacErrors((prev) => withoutFieldError(prev, 'category'));
                  }}
                  placeholder="Kategori"
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(facErrors, 'category')))}`}
                />
                <FieldError message={getFieldError(facErrors, 'category')} />
              </div>
            </div>
            <input value={facForm.description} onChange={(e) => setFacForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi fasilitas" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
            <div>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => {
                  setFacImage(e.target.files?.[0] || null);
                  setFacErrors((prev) => withoutFieldError(prev, 'image'));
                }}
                className="block w-full text-xs"
              />
              <FieldError message={getFieldError(facErrors, 'image')} />
            </div>
            <button
              type="submit"
              disabled={submittingFac}
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              {submittingFac ? 'Menyimpan...' : 'Tambah Fasilitas'}
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {facilities.map((f) => (
              <div key={f.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-bold text-slate-900">{f.name}</p>
                  <p className="text-xs text-slate-600">{f.category}</p>
                </div>
                <button type="button" onClick={() => setConfirmTarget({ kind: 'facility', id: f.id, name: f.name })} aria-label={`Hapus ${f.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        title="Hapus Data?"
        message={`Apakah Anda yakin ingin menghapus "${confirmTarget?.name}"?`}
        confirmLabel="Hapus"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
