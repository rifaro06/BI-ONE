import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/api';
import { extractErrorMessage, extractFieldErrors, storageUrl } from '../../services/apiClient';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { scrollToElement } from '../../utils/scroll';
import { ConfirmModal, ErrorState, FeedbackBanner, FieldError, LoadingState } from '../../components/common/UI';
import { FileDropzone } from '../../components/common/FileDropzone';
import {
  getFieldError,
  inputBorderClass,
  isValidEmail,
  sanitizeDigits,
  sanitizePhoneInput,
  validatePhoneNumber,
  validateRules,
  withoutFieldError,
} from '../../utils/formValidation';

export function AdminSchoolPage() {
  const [profiles, setProfiles] = useState([]);
  const [majors, setMajors] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [majorForm, setMajorForm] = useState({ id: null, code: '', name: '', description: '', career_prospects: '' });
  const [facForm, setFacForm] = useState({ id: null, name: '', category: 'Akademik', description: '', school_profile_id: '', image_path: '' });
  const [facImage, setFacImage] = useState(null);
  const facObjectUrl = useObjectUrl(facImage);
  const facPreviewUrl = facObjectUrl || (facForm.image_path ? storageUrl(facForm.image_path) : '');
  const majorFormRef = useRef(null);
  const facFormRef = useRef(null);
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
      npsn: () => (profile.npsn?.trim() && !/^\d{6,12}$/.test(profile.npsn.trim()) ? 'NPSN harus berisi 6–12 digit angka.' : ''),
      postal_code: () => (profile.postal_code?.trim() && !/^\d{5,10}$/.test(profile.postal_code.trim()) ? 'Kode pos harus berisi 5–10 digit angka.' : ''),
      phone: () => validatePhoneNumber(profile.phone, { required: false, label: 'Nomor WhatsApp / telepon' }),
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
      const payload = {
        code: majorForm.code,
        name: majorForm.name,
        description: majorForm.description,
        career_prospects: majorForm.career_prospects,
      };
      const res = majorForm.id
        ? await adminService.updateMajor(majorForm.id, payload)
        : await adminService.createMajor(payload);
      setMajorForm({ id: null, code: '', name: '', description: '', career_prospects: '' });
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
      const res = facForm.id
        ? await adminService.updateFacility(facForm.id, fd)
        : await adminService.createFacility(fd);
      setFacForm({ id: null, name: '', category: 'Akademik', description: '', school_profile_id: '', image_path: '' });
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
                <input
                  id={`npsn-${p.id}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  aria-invalid={Boolean(getFieldError(pErr, 'npsn'))}
                  value={p.npsn || ''}
                  onChange={(e) => {
                    const clean = sanitizeDigits(e.target.value, 12);
                    setProfiles((arr) => arr.map((x, i) => (i === idx ? { ...x, npsn: clean } : x)));
                    clearProfileErr('npsn');
                  }}
                  placeholder="NPSN (8 digit)"
                  className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(pErr, 'npsn')))}`}
                />
                <FieldError message={getFieldError(pErr, 'npsn')} />
              </div>
              <div>
                <label htmlFor={`principal-${p.id}`} className="block text-xs font-semibold text-slate-700">Kepala Sekolah</label>
                <input id={`principal-${p.id}`} value={p.principal_name || ''} onChange={(e) => setProfiles((arr) => arr.map((x, i) => i === idx ? { ...x, principal_name: e.target.value } : x))} placeholder="Kepala Sekolah" className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
              </div>
              <div>
                <label htmlFor={`phone-${p.id}`} className="block text-xs font-semibold text-slate-700">No. WhatsApp Admin PPDB / Telepon</label>
                <input
                  id={`phone-${p.id}`}
                  type="tel"
                  inputMode="tel"
                  maxLength={20}
                  aria-invalid={Boolean(getFieldError(pErr, 'phone'))}
                  value={p.phone || ''}
                  onChange={(e) => {
                    const clean = sanitizePhoneInput(e.target.value, { allowFormatting: true, maxLength: 20 });
                    setProfiles((arr) => arr.map((x, i) => (i === idx ? { ...x, phone: clean } : x)));
                    clearProfileErr('phone');
                  }}
                  placeholder="08xx-xxxx-xxxx"
                  className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(pErr, 'phone')))}`}
                />
                <FieldError message={getFieldError(pErr, 'phone')} />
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
              <div className="sm:col-span-2">
                <label htmlFor={`address-${p.id}`} className="block text-xs font-semibold text-slate-700">Alamat Sekolah</label>
                <input
                  id={`address-${p.id}`}
                  value={p.address || ''}
                  onChange={(e) => setProfiles((arr) => arr.map((x, i) => (i === idx ? { ...x, address: e.target.value } : x)))}
                  placeholder="Alamat lengkap sekolah"
                  className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
                />
              </div>
              <div>
                <label htmlFor={`postal-${p.id}`} className="block text-xs font-semibold text-slate-700">Kode Pos</label>
                <input
                  id={`postal-${p.id}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  aria-invalid={Boolean(getFieldError(pErr, 'postal_code'))}
                  value={p.postal_code || ''}
                  onChange={(e) => {
                    const clean = sanitizeDigits(e.target.value, 10);
                    setProfiles((arr) => arr.map((x, i) => (i === idx ? { ...x, postal_code: clean } : x)));
                    clearProfileErr('postal_code');
                  }}
                  placeholder="16680"
                  className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-xs ${inputBorderClass(Boolean(getFieldError(pErr, 'postal_code')))}`}
                />
                <FieldError message={getFieldError(pErr, 'postal_code')} />
              </div>
            </div>
            <div>
              <label htmlFor={`welcome-${p.id}`} className="block text-xs font-semibold text-slate-700">Sambutan Pimpinan</label>
              <textarea
                id={`welcome-${p.id}`}
                rows={2}
                value={p.welcome_message || ''}
                onChange={(e) => setProfiles((arr) => arr.map((x, i) => (i === idx ? { ...x, welcome_message: e.target.value } : x)))}
                placeholder="Sambutan resmi kepala sekolah"
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
              />
            </div>
            <div>
              <label htmlFor={`history-${p.id}`} className="block text-xs font-semibold text-slate-700">Sejarah Singkat</label>
              <textarea
                id={`history-${p.id}`}
                rows={2}
                value={p.history || ''}
                onChange={(e) => setProfiles((arr) => arr.map((x, i) => (i === idx ? { ...x, history: e.target.value } : x)))}
                placeholder="Sejarah singkat satuan pendidikan"
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
              />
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

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section ref={majorFormRef} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {majorForm.id ? 'Edit Program Keahlian SMK' : 'Program Keahlian SMK'}
            </h2>
            {majorForm.id ? (
              <button
                type="button"
                onClick={() => {
                  setMajorForm({ id: null, code: '', name: '', description: '', career_prospects: '' });
                  setMajorErrors({});
                }}
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Batal Edit
              </button>
            ) : null}
          </div>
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
            <input value={majorForm.career_prospects} onChange={(e) => setMajorForm((f) => ({ ...f, career_prospects: e.target.value }))} placeholder="Prospek karier lulusan (opsional)" className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
            <button
              type="submit"
              disabled={submittingMajor}
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              {submittingMajor ? 'Menyimpan...' : majorForm.id ? 'Perbarui Jurusan SMK' : 'Tambah Jurusan SMK'}
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {majors.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{m.name} ({m.code})</p>
                  <p className="text-xs text-slate-600">{m.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMajorForm({
                        id: m.id,
                        code: m.code || '',
                        name: m.name || '',
                        description: m.description || '',
                        career_prospects: m.career_prospects || '',
                      });
                      setMajorErrors({});
                      scrollToElement(majorFormRef.current);
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => setConfirmTarget({ kind: 'major', id: m.id, name: m.name })} aria-label={`Hapus ${m.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section ref={facFormRef} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {facForm.id ? 'Edit Fasilitas Sekolah' : 'Fasilitas Sekolah'}
            </h2>
            {facForm.id ? (
              <button
                type="button"
                onClick={() => {
                  setFacForm({ id: null, name: '', category: 'Akademik', description: '', school_profile_id: '', image_path: '' });
                  setFacImage(null);
                  setFacErrors({});
                }}
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Batal Edit
              </button>
            ) : null}
          </div>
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
              <FileDropzone
                id="facility_image"
                label="Foto Fasilitas (Opsional, maks. 2 MB)"
                accept=".jpg,.jpeg,.png,.webp"
                maxSizeMb={2}
                file={facImage}
                error={getFieldError(facErrors, 'image')}
                onFileSelect={(picked) => {
                  setFacImage(picked);
                  setFacErrors((prev) => withoutFieldError(prev, 'image'));
                }}
              />
              {facPreviewUrl ? (
                <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                  <img src={facPreviewUrl} alt="Pratinjau foto fasilitas" className="max-h-36 w-full rounded-lg object-cover" />
                </div>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={submittingFac}
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              {submittingFac ? 'Menyimpan...' : facForm.id ? 'Perbarui Fasilitas' : 'Tambah Fasilitas'}
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {facilities.map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{f.name}</p>
                  <p className="text-xs text-slate-600">{f.category}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFacForm({
                        id: f.id,
                        name: f.name || '',
                        category: f.category || 'Akademik',
                        description: f.description || '',
                        school_profile_id: f.school_profile_id ? String(f.school_profile_id) : '',
                        image_path: f.image_path || '',
                      });
                      setFacImage(null);
                      setFacErrors({});
                      scrollToElement(facFormRef.current);
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => setConfirmTarget({ kind: 'facility', id: f.id, name: f.name })} aria-label={`Hapus ${f.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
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
