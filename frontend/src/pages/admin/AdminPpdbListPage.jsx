import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { adminService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../services/apiClient';
import {
  ConfirmModal,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  FieldError,
  LoadingState,
  StatusBadge,
  formatDateId,
} from '../../components/common/UI';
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

const todayIso = () => new Date().toISOString().slice(0, 10);

const createInitialManualForm = (defaultProfileId = '') => ({
  school_profile_id: defaultProfileId ? String(defaultProfileId) : '',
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
  email: '',
  batch: 'Gelombang I TA 2026/2027',
  status: 'Menunggu Verifikasi',
  submitted_at: todayIso(),
  notes: '',
});

export function AdminPpdbListPage() {
  const { user } = useAuth();
  const ppdbBasePath = user?.role === 'teacher' ? '/guru/ppdb' : '/admin/ppdb';

  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('ALL');
  const [academicYear, setAcademicYear] = useState('ALL');
  const [year, setYear] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');

  const [options, setOptions] = useState({
    school_profiles: [],
    majors: [],
    academic_years: [],
    years: [],
  });
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [manualForm, setManualForm] = useState(() => createInitialManualForm());
  const [manualErrors, setManualErrors] = useState({});
  const [modalError, setModalError] = useState('');
  const [savingManual, setSavingManual] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOptions = useCallback(async () => {
    try {
      const res = await adminService.getPpdbOptions();
      setOptions({
        school_profiles: res?.school_profiles || [],
        majors: res?.majors || [],
        academic_years: res?.academic_years || [],
        years: res?.years || [],
      });
    } catch {
      // Biarkan daftar tetap memuat meski opsi filter gagal dimuat.
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getRegistrations({
        level,
        status,
        academic_year: academicYear,
        year,
        sort,
        search,
        page,
      });
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch {
      setError('Gagal memuat daftar pendaftaran PPDB.');
    } finally {
      setLoading(false);
    }
  }, [level, status, academicYear, year, sort, search, page]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  useEffect(() => {
    load();
  }, [load]);

  const hasActiveFilter =
    level !== '' ||
    status !== 'ALL' ||
    academicYear !== 'ALL' ||
    year !== 'ALL' ||
    sort !== 'newest' ||
    search.trim() !== '';

  const resetFilters = () => {
    setLevel('');
    setStatus('ALL');
    setAcademicYear('ALL');
    setYear('ALL');
    setSort('newest');
    setSearch('');
    setPage(1);
  };

  const selectedProfile = useMemo(
    () => options.school_profiles.find((p) => String(p.id) === String(manualForm.school_profile_id)),
    [options.school_profiles, manualForm.school_profile_id],
  );

  const filteredMajors = useMemo(
    () => options.majors.filter((m) => String(m.school_profile_id) === String(manualForm.school_profile_id)),
    [options.majors, manualForm.school_profile_id],
  );

  const openAddModal = () => {
    const defaultProfileId = options.school_profiles[0]?.id || '';
    const presetBatch =
      academicYear !== 'ALL' ? `Gelombang I TA ${academicYear}` : 'Gelombang I TA 2026/2027';
    setManualForm({
      ...createInitialManualForm(defaultProfileId),
      batch: presetBatch,
    });
    setManualErrors({});
    setModalError('');
    setError('');
    setShowAddModal(true);
  };

  useEffect(() => {
    if (!showAddModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !savingManual) {
        setShowAddModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAddModal, savingManual]);

  const handleSaveManual = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const isSmk = selectedProfile?.school_level === 'SMK';
    const { valid, errors } = validateRules({
      full_name: () => {
        if (!manualForm.full_name.trim()) return 'Nama lengkap calon siswa wajib diisi.';
        if (manualForm.full_name.trim().length < 3) return 'Nama lengkap minimal 3 karakter.';
        return '';
      },
      school_profile_id: () => (!manualForm.school_profile_id ? 'Jenjang sekolah wajib dipilih.' : ''),
      major_id: () => (isSmk && !manualForm.major_id ? 'Kompetensi keahlian SMK wajib dipilih.' : ''),
      batch: () => (!manualForm.batch.trim() ? 'Tahun ajaran / gelombang wajib diisi.' : ''),
      nisn: () => {
        const val = manualForm.nisn.trim();
        if (val && !/^\d{10}$/.test(val)) return 'NISN harus tepat 10 digit angka.';
        return '';
      },
      nik: () => {
        const val = manualForm.nik.trim();
        if (val && !/^\d{16}$/.test(val)) return 'NIK harus tepat 16 digit angka.';
        return '';
      },
      parent_phone: () =>
        validatePhoneNumber(manualForm.parent_phone, {
          required: false,
          label: 'Nomor WhatsApp wali',
        }),
      email: () => {
        const val = manualForm.email.trim();
        if (val && !isValidEmail(val)) return 'Format email siswa tidak valid.';
        return '';
      },
    });

    if (!valid) {
      setManualErrors(errors);
      return;
    }

    setManualErrors({});
    setModalError('');
    setSavingManual(true);
    try {
      const payload = {
        school_profile_id: Number(manualForm.school_profile_id),
        major_id: isSmk && manualForm.major_id ? Number(manualForm.major_id) : null,
        full_name: manualForm.full_name.trim(),
        nisn: manualForm.nisn.trim() || null,
        nik: manualForm.nik.trim() || null,
        birth_place: manualForm.birth_place.trim() || null,
        birth_date: manualForm.birth_date || null,
        gender: manualForm.gender || null,
        address: manualForm.address.trim() || null,
        origin_school: manualForm.origin_school.trim() || null,
        parent_name: manualForm.parent_name.trim() || null,
        parent_phone: manualForm.parent_phone.trim() || null,
        email: manualForm.email.trim() || null,
        batch: manualForm.batch.trim(),
        status: manualForm.status,
        submitted_at: manualForm.submitted_at || null,
        notes: manualForm.notes.trim() || null,
      };
      const res = await adminService.createManualRegistration(payload);
      setShowAddModal(false);
      setFeedback(res.message || 'Data pendaftar PPDB berhasil ditambahkan.');
      await Promise.all([load(), loadOptions()]);
    } catch (err) {
      const serverFieldErrors = extractFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setManualErrors(serverFieldErrors);
      } else {
        setModalError(extractErrorMessage(err));
      }
    } finally {
      setSavingManual(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setFeedback('');
    try {
      const res = await adminService.deleteRegistration(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback(res.message || 'Data pendaftaran PPDB berhasil dihapus.');
      await Promise.all([load(), loadOptions()]);
    } catch (err) {
      setDeleteTarget(null);
      setError(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setError('');
    setFeedback('');
    try {
      const filename = await adminService.exportRegistrationsExcel({
        level,
        status,
        academic_year: academicYear,
        year,
        sort,
        search,
      });
      setFeedback(`Berkas Excel "${filename}" berhasil diunduh.`);
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal mengekspor data PPDB ke Excel.'));
    } finally {
      setExporting(false);
    }
  };

  const clearManualErr = (field) => setManualErrors((prev) => withoutFieldError(prev, field));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Pusat Data &amp; Verifikasi PPDB</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola data pendaftar SMP &amp; SMK, saring per tahun ajaran atau urutan tanggal, tambah/hapus data manual, dan ekspor ke Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100 active:scale-[0.99] disabled:opacity-60"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            {exporting ? 'Menyiapkan Excel...' : 'Ekspor ke Excel (.xlsx)'}
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-sky-800 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Data PPDB
          </button>
        </div>
      </div>

      {feedback ? <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} /> : null}

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          <select
            value={level}
            onChange={(e) => { setLevel(e.target.value); setPage(1); }}
            aria-label="Filter jenjang"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
          >
            <option value="">Semua Jenjang</option>
            <option value="SMP">SMP</option>
            <option value="SMK">SMK</option>
          </select>

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            aria-label="Filter status"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
          >
            <option value="ALL">Semua Status</option>
            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            <option value="Perlu Perbaikan">Perlu Perbaikan</option>
            <option value="Sedang Diproses">Sedang Diproses</option>
            <option value="Diterima">Diterima</option>
            <option value="Ditolak">Ditolak</option>
          </select>

          <select
            value={academicYear}
            onChange={(e) => { setAcademicYear(e.target.value); setPage(1); }}
            aria-label="Filter tahun ajaran"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
          >
            <option value="ALL">Semua Tahun Ajaran</option>
            {options.academic_years.map((ay) => (
              <option key={ay} value={ay}>
                TA {ay} (1 Tahun Ajaran)
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => { setYear(e.target.value); setPage(1); }}
            aria-label="Filter tahun daftar"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
          >
            <option value="ALL">Semua Tahun</option>
            {options.years.map((y) => (
              <option key={y} value={y}>
                Tahun {y}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            aria-label="Urutan tanggal"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
          >
            <option value="newest">Urutan: Tanggal Terbaru</option>
            <option value="oldest">Urutan: Tanggal Terlama</option>
            <option value="name_asc">Urutan: Nama A – Z</option>
            <option value="name_desc">Urutan: Nama Z – A</option>
          </select>

          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari nama, no. PPDB, NISN..."
              aria-label="Cari pendaftar"
              className="min-h-11 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-xs transition-colors focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
          <span>
            Total data sesuai filter: <strong className="text-slate-900">{meta?.total ?? items.length}</strong> pendaftar
          </span>
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-sky-700 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filter
            </button>
          ) : null}
        </div>
      </div>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? (
        <EmptyState
          title="Belum ada data pendaftar sesuai filter"
          description="Ubah filter periode/status di atas atau tambahkan data PPDB secara manual."
        />
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <>
          <div className="space-y-3 md:hidden">
            {items.map((reg) => (
              <article key={reg.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{reg.full_name}</p>
                    <p className="text-xs text-slate-500">{reg.registration_number} • NISN: {reg.nisn || '-'}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-sky-800">{reg.batch}</p>
                  </div>
                  <StatusBadge status={reg.status} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>
                    <strong className="font-semibold text-slate-800">{reg.school_profile?.school_level}</strong>
                    {reg.major ? ` (${reg.major.code})` : ''} • {formatDateId(reg.submitted_at || reg.created_at)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`${ppdbBasePath}/${reg.id}`}
                      className="inline-flex min-h-10 items-center rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99]"
                    >
                      Detail
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(reg)}
                      aria-label={`Hapus ${reg.full_name}`}
                      className="inline-flex min-h-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">No. PPDB &amp; Nama</th>
                  <th className="px-4 py-3">Jenjang</th>
                  <th className="px-4 py-3">Tahun Ajaran</th>
                  <th className="px-4 py-3">Tanggal Daftar</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((reg) => (
                  <tr key={reg.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{reg.full_name}</p>
                      <p className="text-xs text-slate-500">{reg.registration_number} • NISN: {reg.nisn || '-'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-slate-800">{reg.school_profile?.school_level}</span>
                      {reg.major ? <p className="text-xs text-slate-500">{reg.major.code}</p> : null}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700">{reg.batch || '-'}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{formatDateId(reg.submitted_at || reg.created_at)}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={reg.status} /></td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`${ppdbBasePath}/${reg.id}`}
                          className="inline-flex min-h-10 items-center rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99]"
                        >
                          Detail &amp; Verifikasi
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(reg)}
                          aria-label={`Hapus ${reg.full_name}`}
                          className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {meta && meta.last_page > 1 ? (
        <div className="flex justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50">
            Sebelumnya
          </button>
          <span className="self-center text-xs text-slate-600">Hal {meta.current_page} / {meta.last_page}</span>
          <button type="button" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50">
            Berikutnya
          </button>
        </div>
      ) : null}

      {showAddModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-ppdb-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingManual) setShowAddModal(false);
          }}
        >
          <div className="animate-panel-in flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 id="add-ppdb-modal-title" className="text-lg font-bold text-slate-900">
                  Tambah Data Pendaftar PPDB (Manual)
                </h2>
                <p className="text-xs text-slate-600">Input langsung oleh Admin/Guru untuk pusat pendataan PPDB terpadu.</p>
              </div>
              <button
                type="button"
                disabled={savingManual}
                onClick={() => setShowAddModal(false)}
                aria-label="Tutup modal tambah data"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form noValidate onSubmit={handleSaveManual} className="overflow-y-auto px-6 py-5 space-y-4">
              {modalError ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
                  {modalError}
                </div>
              ) : null}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="m-name" className="block text-xs font-semibold text-slate-800">
                    Nama Lengkap Calon Siswa <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="m-name"
                    aria-invalid={Boolean(getFieldError(manualErrors, 'full_name'))}
                    value={manualForm.full_name}
                    onChange={(e) => {
                      setManualForm((f) => ({ ...f, full_name: e.target.value }));
                      clearManualErr('full_name');
                    }}
                    placeholder="Nama sesuai ijazah / akta kelahiran"
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'full_name')))}`}
                  />
                  <FieldError message={getFieldError(manualErrors, 'full_name')} />
                </div>

                <div>
                  <label htmlFor="m-school" className="block text-xs font-semibold text-slate-800">
                    Jenjang Tujuan <span className="text-red-700">*</span>
                  </label>
                  <select
                    id="m-school"
                    aria-invalid={Boolean(getFieldError(manualErrors, 'school_profile_id'))}
                    value={manualForm.school_profile_id}
                    onChange={(e) => {
                      setManualForm((f) => ({ ...f, school_profile_id: e.target.value, major_id: '' }));
                      clearManualErr('school_profile_id');
                      clearManualErr('major_id');
                    }}
                    className={`mt-1 min-h-10 w-full rounded-xl border bg-white px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'school_profile_id')))}`}
                  >
                    <option value="">-- Pilih Jenjang --</option>
                    {options.school_profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.school_level} — {p.school_name}
                      </option>
                    ))}
                  </select>
                  <FieldError message={getFieldError(manualErrors, 'school_profile_id')} />
                </div>

                {selectedProfile?.school_level === 'SMK' ? (
                  <div>
                    <label htmlFor="m-major" className="block text-xs font-semibold text-slate-800">
                      Kompetensi Keahlian SMK <span className="text-red-700">*</span>
                    </label>
                    <select
                      id="m-major"
                      aria-invalid={Boolean(getFieldError(manualErrors, 'major_id'))}
                      value={manualForm.major_id}
                      onChange={(e) => {
                        setManualForm((f) => ({ ...f, major_id: e.target.value }));
                        clearManualErr('major_id');
                      }}
                      className={`mt-1 min-h-10 w-full rounded-xl border bg-white px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'major_id')))}`}
                    >
                      <option value="">-- Pilih Jurusan SMK --</option>
                      {filteredMajors.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.code} — {m.name}
                        </option>
                      ))}
                    </select>
                    <FieldError message={getFieldError(manualErrors, 'major_id')} />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="m-gender" className="block text-xs font-semibold text-slate-800">Jenis Kelamin</label>
                    <select
                      id="m-gender"
                      value={manualForm.gender}
                      onChange={(e) => setManualForm((f) => ({ ...f, gender: e.target.value }))}
                      className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="m-batch" className="block text-xs font-semibold text-slate-800">
                    Tahun Ajaran / Gelombang <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="m-batch"
                    list="ppdb-batch-suggestions"
                    aria-invalid={Boolean(getFieldError(manualErrors, 'batch'))}
                    value={manualForm.batch}
                    onChange={(e) => {
                      setManualForm((f) => ({ ...f, batch: e.target.value }));
                      clearManualErr('batch');
                    }}
                    placeholder="Contoh: Gelombang I TA 2026/2027"
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'batch')))}`}
                  />
                  <datalist id="ppdb-batch-suggestions">
                    {options.academic_years.map((ay) => (
                      <option key={ay} value={`Gelombang I TA ${ay}`} />
                    ))}
                  </datalist>
                  <FieldError message={getFieldError(manualErrors, 'batch')} />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="m-submitted-at" className="block text-xs font-semibold text-slate-800">Tanggal Daftar</label>
                    <input
                      id="m-submitted-at"
                      type="date"
                      value={manualForm.submitted_at}
                      onChange={(e) => setManualForm((f) => ({ ...f, submitted_at: e.target.value }))}
                      className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="m-status" className="block text-xs font-semibold text-slate-800">Status Seleksi</label>
                    <select
                      id="m-status"
                      value={manualForm.status}
                      onChange={(e) => setManualForm((f) => ({ ...f, status: e.target.value }))}
                      className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                    >
                      <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                      <option value="Sedang Diproses">Sedang Diproses</option>
                      <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                      <option value="Diterima">Diterima</option>
                      <option value="Ditolak">Ditolak</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="m-nisn" className="block text-xs font-semibold text-slate-800">NISN (10 digit, opsional)</label>
                  <input
                    id="m-nisn"
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    aria-invalid={Boolean(getFieldError(manualErrors, 'nisn'))}
                    value={manualForm.nisn}
                    onChange={(e) => {
                      const clean = sanitizeDigits(e.target.value, 10);
                      setManualForm((f) => ({ ...f, nisn: clean }));
                      clearManualErr('nisn');
                    }}
                    placeholder="00xxxxxxxx"
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'nisn')))}`}
                  />
                  <FieldError message={getFieldError(manualErrors, 'nisn')} />
                </div>

                <div>
                  <label htmlFor="m-nik" className="block text-xs font-semibold text-slate-800">NIK (16 digit, opsional)</label>
                  <input
                    id="m-nik"
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    aria-invalid={Boolean(getFieldError(manualErrors, 'nik'))}
                    value={manualForm.nik}
                    onChange={(e) => {
                      const clean = sanitizeDigits(e.target.value, 16);
                      setManualForm((f) => ({ ...f, nik: clean }));
                      clearManualErr('nik');
                    }}
                    placeholder="3201xxxxxxxxxxxx"
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'nik')))}`}
                  />
                  <FieldError message={getFieldError(manualErrors, 'nik')} />
                </div>

                <div>
                  <label htmlFor="m-birth-place" className="block text-xs font-semibold text-slate-800">Tempat Lahir</label>
                  <input
                    id="m-birth-place"
                    value={manualForm.birth_place}
                    onChange={(e) => setManualForm((f) => ({ ...f, birth_place: e.target.value }))}
                    placeholder="Bogor"
                    className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="m-birth-date" className="block text-xs font-semibold text-slate-800">Tanggal Lahir</label>
                  <input
                    id="m-birth-date"
                    type="date"
                    max={todayIso()}
                    aria-invalid={Boolean(getFieldError(manualErrors, 'birth_date'))}
                    value={manualForm.birth_date}
                    onChange={(e) => {
                      setManualForm((f) => ({ ...f, birth_date: e.target.value }));
                      clearManualErr('birth_date');
                    }}
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'birth_date')))}`}
                  />
                  <FieldError message={getFieldError(manualErrors, 'birth_date')} />
                </div>

                {selectedProfile?.school_level === 'SMK' ? (
                  <div>
                    <label htmlFor="m-gender-smk" className="block text-xs font-semibold text-slate-800">Jenis Kelamin</label>
                    <select
                      id="m-gender-smk"
                      value={manualForm.gender}
                      onChange={(e) => setManualForm((f) => ({ ...f, gender: e.target.value }))}
                      className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>
                ) : null}

                <div>
                  <label htmlFor="m-origin" className="block text-xs font-semibold text-slate-800">Sekolah Asal</label>
                  <input
                    id="m-origin"
                    value={manualForm.origin_school}
                    onChange={(e) => setManualForm((f) => ({ ...f, origin_school: e.target.value }))}
                    placeholder="SDN / SMP asal"
                    className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="m-parent-name" className="block text-xs font-semibold text-slate-800">Nama Orang Tua / Wali</label>
                  <input
                    id="m-parent-name"
                    value={manualForm.parent_name}
                    onChange={(e) => setManualForm((f) => ({ ...f, parent_name: e.target.value }))}
                    placeholder="Nama ayah/ibu/wali"
                    className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="m-parent-phone" className="block text-xs font-semibold text-slate-800">No. WhatsApp Wali</label>
                  <input
                    id="m-parent-phone"
                    type="tel"
                    inputMode="tel"
                    maxLength={16}
                    aria-invalid={Boolean(getFieldError(manualErrors, 'parent_phone'))}
                    value={manualForm.parent_phone}
                    onChange={(e) => {
                      const clean = sanitizePhoneInput(e.target.value, { maxLength: 16 });
                      setManualForm((f) => ({ ...f, parent_phone: clean }));
                      clearManualErr('parent_phone');
                    }}
                    placeholder="0812xxxxxxxx"
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'parent_phone')))}`}
                  />
                  <FieldError message={getFieldError(manualErrors, 'parent_phone')} />
                </div>

                <div>
                  <label htmlFor="m-email" className="block text-xs font-semibold text-slate-800">Email Siswa (Opsional)</label>
                  <input
                    id="m-email"
                    type="email"
                    aria-invalid={Boolean(getFieldError(manualErrors, 'email'))}
                    value={manualForm.email}
                    onChange={(e) => {
                      setManualForm((f) => ({ ...f, email: e.target.value }));
                      clearManualErr('email');
                    }}
                    placeholder="Kosongkan bila daftar luring"
                    className={`mt-1 min-h-10 w-full rounded-xl border px-3 text-sm ${inputBorderClass(Boolean(getFieldError(manualErrors, 'email')))}`}
                  />
                  <FieldError message={getFieldError(manualErrors, 'email')} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="m-address" className="block text-xs font-semibold text-slate-800">Alamat Lengkap</label>
                  <textarea
                    id="m-address"
                    rows={2}
                    value={manualForm.address}
                    onChange={(e) => setManualForm((f) => ({ ...f, address: e.target.value }))}
                    placeholder="Alamat domisili calon siswa"
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="m-notes" className="block text-xs font-semibold text-slate-800">Catatan Panitia (Opsional)</label>
                  <input
                    id="m-notes"
                    value={manualForm.notes}
                    onChange={(e) => setManualForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Contoh: Pendaftaran jalur offline langsung di sekolah"
                    className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={savingManual}
                  onClick={() => setShowAddModal(false)}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingManual}
                  className="min-h-11 rounded-xl bg-sky-700 px-5 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60"
                >
                  {savingManual ? 'Menyimpan...' : 'Simpan Data PPDB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Data Pendaftar PPDB?"
        message={
          deleteTarget
            ? `Data PPDB milik "${deleteTarget.full_name}" (${deleteTarget.registration_number || 'tanpa nomor'}) beserta berkasnya akan dihapus permanen.`
            : ''
        }
        confirmLabel="Ya, Hapus Data"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
