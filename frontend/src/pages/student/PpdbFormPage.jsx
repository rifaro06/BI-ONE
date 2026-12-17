import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Send } from 'lucide-react';
import { ppdbService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { ConfirmModal, ErrorState, FeedbackBanner, FieldError, LoadingState, StatusBadge } from '../../components/common/UI';
import {
  getFieldError,
  inputBorderClass,
  sanitizeDigits,
  sanitizePhoneInput,
  validatePhoneNumber,
  validateRules,
  withoutFieldError,
} from '../../utils/formValidation';
import { PpdbWhatsappReminder } from '../../components/student/PpdbWhatsappReminder';

export function PpdbFormPage() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [majors, setMajors] = useState([]);
  const [existingReg, setExistingReg] = useState(null);
  const [form, setForm] = useState({
    school_profile_id: '',
    major_id: '',
    full_name: '',
    nisn: '',
    nik: '',
    birth_place: '',
    birth_date: '',
    gender: 'L',
    address: '',
    origin_school: '',
    parent_name: '',
    parent_phone: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ppdbService.getMyRegistration();
      const profs = data.school_profiles || [];
      setProfiles(profs);
      setMajors(data.majors || []);
      setExistingReg(data.registration);

      const reg = data.registration;
      if (reg) {
        setForm({
          school_profile_id: String(reg.school_profile_id || profs[0]?.id || ''),
          major_id: reg.major_id ? String(reg.major_id) : '',
          full_name: reg.full_name || user?.name || '',
          nisn: reg.nisn || '',
          nik: reg.nik || '',
          birth_place: reg.birth_place || '',
          birth_date: reg.birth_date ? String(reg.birth_date).slice(0, 10) : '',
          gender: reg.gender || 'L',
          address: reg.address || '',
          origin_school: reg.origin_school || '',
          parent_name: reg.parent_name || '',
          parent_phone: reg.parent_phone || '',
        });
      } else {
        setForm((f) => ({
          ...f,
          school_profile_id: String(profs[0]?.id || ''),
          full_name: user?.name || '',
          parent_phone: '',
        }));
      }
    } catch {
      setError('Gagal memuat formulir PPDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectedProfile = profiles.find((p) => String(p.id) === String(form.school_profile_id));
  const isSmk = selectedProfile?.school_level === 'SMK';
  const locked = existingReg && ['Sedang Diproses', 'Diterima', 'Ditolak'].includes(existingReg.status);

  const validateForm = (action) => {
    const isSubmit = action === 'submit';
    return validateRules({
      school_profile_id: () => (!form.school_profile_id ? 'Pilih jenjang pendidikan terlebih dahulu.' : ''),
      major_id: () => (isSubmit && isSmk && !form.major_id ? 'Kompetensi keahlian wajib dipilih untuk jenjang SMK.' : ''),
      full_name: () => {
        if (!form.full_name.trim()) return 'Nama lengkap wajib diisi.';
        if (form.full_name.trim().length < 3) return 'Nama lengkap minimal 3 karakter.';
        return '';
      },
      nisn: () => {
        const val = form.nisn.trim();
        if (isSubmit && !val) return 'NISN wajib diisi untuk pendaftaran final.';
        if (val && !/^\d{10}$/.test(val)) return 'NISN harus terdiri dari tepat 10 digit angka.';
        return '';
      },
      nik: () => {
        const val = form.nik.trim();
        if (isSubmit && !val) return 'NIK wajib diisi untuk pendaftaran final.';
        if (val && !/^\d{16}$/.test(val)) return 'NIK harus terdiri dari tepat 16 digit angka.';
        return '';
      },
      birth_place: () => (isSubmit && !form.birth_place.trim() ? 'Tempat lahir wajib diisi.' : ''),
      birth_date: () => (isSubmit && !form.birth_date ? 'Tanggal lahir wajib diisi.' : ''),
      gender: () => (isSubmit && !form.gender ? 'Jenis kelamin wajib dipilih.' : ''),
      origin_school: () => (isSubmit && !form.origin_school.trim() ? 'Sekolah asal wajib diisi.' : ''),
      address: () => (isSubmit && !form.address.trim() ? 'Alamat lengkap domisili wajib diisi.' : ''),
      parent_name: () => (isSubmit && !form.parent_name.trim() ? 'Nama orang tua / wali wajib diisi.' : ''),
      parent_phone: () =>
        validatePhoneNumber(form.parent_phone, {
          required: isSubmit,
          label: 'Nomor WhatsApp wali',
          requiredMessage: 'Nomor WhatsApp wali wajib diisi.',
        }),
    });
  };

  const handleOpenSubmitConfirm = () => {
    setError('');
    setFeedback('');
    const { valid, errors } = validateForm('submit');
    if (!valid) {
      setFieldErrors(errors);
      setError('Lengkapi kolom yang bertanda merah sebelum mengirim pendaftaran final.');
      return;
    }
    setFieldErrors({});
    setConfirmOpen(true);
  };

  const save = async (action) => {
    setError('');
    setFeedback('');
    const { valid, errors } = validateForm(action);
    if (!valid) {
      setFieldErrors(errors);
      setError('Periksa kembali isian formulir yang bertanda merah.');
      setConfirmOpen(false);
      return;
    }

    setSaving(true);
    setFieldErrors({});
    try {
      const res = await ppdbService.saveRegistration({
        ...form,
        major_id: isSmk && form.major_id ? Number(form.major_id) : null,
        school_profile_id: Number(form.school_profile_id),
        action,
      });
      setExistingReg(res.data);
      setFeedback(res.message);
      setConfirmOpen(false);
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal menyimpan formulir PPDB.'));
      setFieldErrors(extractFieldErrors(err));
      setConfirmOpen(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Memuat formulir PPDB..." />;

  const stepBiodataComplete = Boolean(form.full_name.trim() && form.nisn.trim() && form.nik.trim() && form.parent_phone.trim());
  const requiredDocsCount = (existingReg?.documents || []).filter((d) =>
    ['kk', 'akta_kelahiran', 'rapor', 'pas_foto'].includes(d.document_type),
  ).length;
  const stepSubmitted = Boolean(existingReg && existingReg.status !== 'draft');

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Formulir Pendaftaran PPDB</h1>
            <p className="mt-1 text-sm text-slate-600">
              Lengkapi biodata, pilih jenjang SMP atau SMK, simpan draf terlebih dahulu, lalu unggah 4 dokumen wajib sebelum mengirim pendaftaran final.
            </p>
          </div>
          <StatusBadge status={existingReg?.status || 'draft'} />
        </div>

        <ol className="mt-5 grid gap-2 border-t border-slate-200 pt-4 text-xs sm:grid-cols-3" aria-label="Tahapan pengisian PPDB">
          <li className={`rounded-xl border px-3 py-2 font-semibold ${stepBiodataComplete ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-sky-200 bg-sky-50 text-sky-900'}`}>
            Tahap 1: Jenjang &amp; Biodata
          </li>
          <li className={`rounded-xl border px-3 py-2 font-semibold ${requiredDocsCount === 4 ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
            Tahap 2: Berkas Wajib ({requiredDocsCount}/4)
          </li>
          <li className={`rounded-xl border px-3 py-2 font-semibold ${stepSubmitted ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
            Tahap 3: Kirim Pendaftaran Final
          </li>
        </ol>
      </div>

      {error ? <ErrorState message={error} /> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid items-start gap-6 xl:grid-cols-12">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save('draft');
        }}
        className="min-w-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 xl:col-span-8"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">1. Pilihan Jenjang Pendidikan</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {profiles.map((p) => {
              const checked = String(form.school_profile_id) === String(p.id);
              return (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    checked ? 'border-sky-600 bg-sky-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="school_profile_id"
                    value={p.id}
                    disabled={locked}
                    checked={checked}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, school_profile_id: e.target.value, major_id: '' }));
                      setFieldErrors((prev) => withoutFieldError(withoutFieldError(prev, 'school_profile_id'), 'major_id'));
                    }}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-bold text-slate-900">{p.school_name}</p>
                    <p className="text-xs text-slate-600">Jenjang {p.school_level}</p>
                  </div>
                </label>
              );
            })}
          </div>
          <FieldError message={getFieldError(fieldErrors, 'school_profile_id')} />

          {isSmk ? (
            <div className="mt-4">
              <label htmlFor="major_id" className="block text-sm font-semibold text-slate-800">
                Pilihan Kompetensi Keahlian (Wajib untuk SMK)
              </label>
              <select
                id="major_id"
                disabled={locked}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'major_id'))}
                value={form.major_id}
                onChange={(e) => {
                  setForm((f) => ({ ...f, major_id: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'major_id'));
                }}
                className={`mt-1.5 min-h-11 w-full rounded-xl border bg-white px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'major_id')))}`}
              >
                <option value="">-- Pilih Kompetensi Keahlian SMK --</option>
                {majors.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.code})</option>
                ))}
              </select>
              <FieldError message={getFieldError(fieldErrors, 'major_id')} />
            </div>
          ) : null}
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold text-slate-900">2. Biodata Calon Peserta Didik</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="full_name" className="block text-sm font-semibold text-slate-800">Nama Lengkap Sesuai Akta</label>
              <input
                id="full_name"
                disabled={locked}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'full_name'))}
                value={form.full_name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, full_name: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'full_name'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'full_name')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'full_name')} />
            </div>

            <div>
              <label htmlFor="nisn" className="block text-sm font-semibold text-slate-800">NISN (10 Digit)</label>
              <input
                id="nisn"
                type="text"
                inputMode="numeric"
                maxLength={10}
                disabled={locked}
                placeholder="Contoh: 0091234567"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'nisn'))}
                value={form.nisn}
                onChange={(e) => {
                  const clean = sanitizeDigits(e.target.value, 10);
                  setForm((f) => ({ ...f, nisn: clean }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'nisn'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'nisn')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'nisn')} />
            </div>

            <div>
              <label htmlFor="nik" className="block text-sm font-semibold text-slate-800">NIK (16 Digit)</label>
              <input
                id="nik"
                type="text"
                inputMode="numeric"
                maxLength={16}
                disabled={locked}
                placeholder="Contoh: 3201xxxxxxxxxxxx"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'nik'))}
                value={form.nik}
                onChange={(e) => {
                  const clean = sanitizeDigits(e.target.value, 16);
                  setForm((f) => ({ ...f, nik: clean }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'nik'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'nik')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'nik')} />
            </div>

            <div>
              <label htmlFor="birth_place" className="block text-sm font-semibold text-slate-800">Tempat Lahir</label>
              <input
                id="birth_place"
                disabled={locked}
                placeholder="Contoh: Bogor"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'birth_place'))}
                value={form.birth_place}
                onChange={(e) => {
                  setForm((f) => ({ ...f, birth_place: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'birth_place'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'birth_place')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'birth_place')} />
            </div>

            <div>
              <label htmlFor="birth_date" className="block text-sm font-semibold text-slate-800">Tanggal Lahir</label>
              <input
                id="birth_date"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                disabled={locked}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'birth_date'))}
                value={form.birth_date}
                onChange={(e) => {
                  setForm((f) => ({ ...f, birth_date: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'birth_date'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'birth_date')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'birth_date')} />
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-semibold text-slate-800">Jenis Kelamin</label>
              <select
                id="gender"
                disabled={locked}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'gender'))}
                value={form.gender}
                onChange={(e) => {
                  setForm((f) => ({ ...f, gender: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'gender'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border bg-white px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'gender')))}`}
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
              <FieldError message={getFieldError(fieldErrors, 'gender')} />
            </div>

            <div>
              <label htmlFor="origin_school" className="block text-sm font-semibold text-slate-800">Sekolah Asal</label>
              <input
                id="origin_school"
                disabled={locked}
                placeholder="Nama SD/MI atau SMP/MTs asal"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'origin_school'))}
                value={form.origin_school}
                onChange={(e) => {
                  setForm((f) => ({ ...f, origin_school: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'origin_school'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'origin_school')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'origin_school')} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-semibold text-slate-800">Alamat Lengkap Domisili</label>
              <textarea
                id="address"
                rows={3}
                disabled={locked}
                placeholder="Alamat domisili lengkap beserta RT/RW, kelurahan, dan kecamatan"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'address'))}
                value={form.address}
                onChange={(e) => {
                  setForm((f) => ({ ...f, address: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'address'));
                }}
                className={`mt-1 w-full rounded-xl border p-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'address')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'address')} />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold text-slate-900">3. Data Orang Tua / Wali</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="parent_name" className="block text-sm font-semibold text-slate-800">Nama Orang Tua / Wali</label>
              <input
                id="parent_name"
                disabled={locked}
                placeholder="Nama lengkap ayah/ibu/wali"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'parent_name'))}
                value={form.parent_name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, parent_name: e.target.value }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'parent_name'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'parent_name')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'parent_name')} />
            </div>
            <div>
              <label htmlFor="parent_phone" className="block text-sm font-semibold text-slate-800">Nomor WhatsApp Wali</label>
              <input
                id="parent_phone"
                type="tel"
                inputMode="tel"
                maxLength={16}
                disabled={locked}
                placeholder="Contoh: 081234567890"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'parent_phone'))}
                value={form.parent_phone}
                onChange={(e) => {
                  const clean = sanitizePhoneInput(e.target.value, { maxLength: 16 });
                  setForm((f) => ({ ...f, parent_phone: clean }));
                  setFieldErrors((prev) => withoutFieldError(prev, 'parent_phone'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border px-3.5 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'parent_phone')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'parent_phone')} />
            </div>
          </div>
        </div>

        {!locked ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-all hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Menyimpan...' : 'Simpan Draf'}
              </button>
              <Link
                to="/siswa/dokumen"
                className="inline-flex min-h-11 items-center rounded-xl bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-100"
              >
                Lanjut ke Unggah Dokumen
              </Link>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleOpenSubmitConfirm}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Kirim Pendaftaran Final
            </button>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-100 p-3 text-xs font-medium text-slate-700">
            Formulir pendaftaran terkunci karena sedang dalam proses atau sudah mendapat keputusan panitia.
          </p>
        )}
      </form>

      <div className="min-w-0 space-y-6 xl:col-span-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Panduan Singkat Pengisian</h2>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-600">
            <li>• Simpan draf terlebih dahulu untuk membuka menu unggah dokumen persyaratan.</li>
            <li>• Siapkan 4 berkas wajib: KK, Akta Kelahiran, Rapor, dan Pas Foto 3x4 (maks. 2 MB/berkas).</li>
            <li>• Pastikan NISN (10 digit) dan NIK (16 digit) sesuai dengan Kartu Keluarga &amp; ijazah sebelumnya.</li>
          </ul>
          <Link
            to="/siswa/dokumen"
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100"
          >
            Buka Halaman Dokumen ({requiredDocsCount}/4)
          </Link>
        </section>

        <PpdbWhatsappReminder registration={existingReg} user={user} profiles={profiles} />
      </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Kirim Pendaftaran PPDB?"
        message="Pastikan biodata dan 4 dokumen wajib (KK, Akta Kelahiran, Rapor, Pas Foto) sudah benar. Setelah dikirim, status akan berubah menjadi Menunggu Verifikasi."
        confirmLabel="Ya, Kirim Sekarang"
        loading={saving}
        onConfirm={() => save('submit')}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
