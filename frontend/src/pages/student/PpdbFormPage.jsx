import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Send } from 'lucide-react';
import { ppdbService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import { ConfirmModal, ErrorState, LoadingState, StatusBadge } from '../../components/common/UI';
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
          parent_phone: user?.phone || '',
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

  const save = async (action) => {
    setSaving(true);
    setError('');
    setFieldErrors({});
    setFeedback('');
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

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Formulir Pendaftaran PPDB</h1>
          <p className="mt-1 text-sm text-slate-600">
            Lengkapi biodata, pilih jenjang SMP atau SMK, simpan draf terlebih dahulu, lalu unggah 4 dokumen wajib sebelum mengirim pendaftaran final.
          </p>
        </div>
        <StatusBadge status={existingReg?.status || 'draft'} />
      </div>

      {error ? <ErrorState message={error} /> : null}
      {feedback ? (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {feedback}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save('draft');
        }}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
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
                    onChange={(e) => setForm((f) => ({ ...f, school_profile_id: e.target.value, major_id: '' }))}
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

          {isSmk ? (
            <div className="mt-4">
              <label htmlFor="major_id" className="block text-sm font-semibold text-slate-800">
                Pilihan Kompetensi Keahlian (Wajib untuk SMK)
              </label>
              <select
                id="major_id"
                disabled={locked}
                value={form.major_id}
                onChange={(e) => setForm((f) => ({ ...f, major_id: e.target.value }))}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">-- Pilih Kompetensi Keahlian SMK --</option>
                {majors.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.code})</option>
                ))}
              </select>
              {fieldErrors.major_id ? <p className="mt-1 text-xs text-red-700">{fieldErrors.major_id[0]}</p> : null}
            </div>
          ) : null}
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold text-slate-900">2. Biodata Calon Peserta Didik</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="full_name" className="block text-sm font-semibold text-slate-800">Nama Lengkap Sesuai Akta</label>
              <input id="full_name" required disabled={locked} value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
              {fieldErrors.full_name ? <p className="mt-1 text-xs text-red-700">{fieldErrors.full_name[0]}</p> : null}
            </div>

            <div>
              <label htmlFor="nisn" className="block text-sm font-semibold text-slate-800">NISN (10 Digit)</label>
              <input id="nisn" maxLength={10} disabled={locked} value={form.nisn} onChange={(e) => setForm((f) => ({ ...f, nisn: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
              {fieldErrors.nisn ? <p className="mt-1 text-xs text-red-700">{fieldErrors.nisn[0]}</p> : null}
            </div>

            <div>
              <label htmlFor="nik" className="block text-sm font-semibold text-slate-800">NIK (16 Digit)</label>
              <input id="nik" maxLength={16} disabled={locked} value={form.nik} onChange={(e) => setForm((f) => ({ ...f, nik: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
              {fieldErrors.nik ? <p className="mt-1 text-xs text-red-700">{fieldErrors.nik[0]}</p> : null}
            </div>

            <div>
              <label htmlFor="birth_place" className="block text-sm font-semibold text-slate-800">Tempat Lahir</label>
              <input id="birth_place" disabled={locked} value={form.birth_place} onChange={(e) => setForm((f) => ({ ...f, birth_place: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            </div>

            <div>
              <label htmlFor="birth_date" className="block text-sm font-semibold text-slate-800">Tanggal Lahir</label>
              <input id="birth_date" type="date" disabled={locked} value={form.birth_date} onChange={(e) => setForm((f) => ({ ...f, birth_date: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-semibold text-slate-800">Jenis Kelamin</label>
              <select id="gender" disabled={locked} value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>

            <div>
              <label htmlFor="origin_school" className="block text-sm font-semibold text-slate-800">Sekolah Asal</label>
              <input id="origin_school" disabled={locked} value={form.origin_school} onChange={(e) => setForm((f) => ({ ...f, origin_school: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-semibold text-slate-800">Alamat Lengkap Domisili</label>
              <textarea id="address" rows={3} disabled={locked} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm" />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold text-slate-900">3. Data Orang Tua / Wali</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="parent_name" className="block text-sm font-semibold text-slate-800">Nama Orang Tua / Wali</label>
              <input id="parent_name" disabled={locked} value={form.parent_name} onChange={(e) => setForm((f) => ({ ...f, parent_name: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            </div>
            <div>
              <label htmlFor="parent_phone" className="block text-sm font-semibold text-slate-800">Nomor WhatsApp Wali</label>
              <input id="parent_phone" disabled={locked} value={form.parent_phone} onChange={(e) => setForm((f) => ({ ...f, parent_phone: e.target.value }))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
            </div>
          </div>
        </div>

        {!locked ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Simpan Draf
              </button>
              <Link
                to="/siswa/dokumen"
                className="inline-flex min-h-11 items-center rounded-xl bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-900 hover:bg-sky-100"
              >
                Lanjut ke Unggah Dokumen →
              </Link>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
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

      <PpdbWhatsappReminder registration={existingReg} user={user} profiles={profiles} />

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
