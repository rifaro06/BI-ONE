import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/api';
import { extractErrorMessage, extractFieldErrors, fetchAuthorizedBlobUrl } from '../../services/apiClient';
import { scrollToElement } from '../../utils/scroll';
import { ErrorState, FeedbackBanner, FieldError, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';
import { getFieldError, inputBorderClass, withoutFieldError } from '../../utils/formValidation';

export function AdminPpdbDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const ppdbBasePath = user?.role === 'teacher' ? '/guru/ppdb' : '/admin/ppdb';
  const [reg, setReg] = useState(null);
  const [statusValue, setStatusValue] = useState('Menunggu Verifikasi');
  const [statusNotes, setStatusNotes] = useState('');
  const [docNotes, setDocNotes] = useState({});
  const [preview, setPreview] = useState(null);
  const previewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifyingDocId, setVerifyingDocId] = useState(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getRegistrationDetail(id);
      setReg(data);
      setStatusValue(data.status);
    } catch {
      setError('Gagal memuat detail pendaftar.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!preview) return undefined;
    scrollToElement(previewRef.current, 'start');
    return () => {
      if (preview.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  const openDocument = async (doc) => {
    try {
      const res = await fetchAuthorizedBlobUrl(`/admin/ppdb/documents/${doc.id}/file`);
      setPreview({ name: doc.original_name, ...res });
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal membuka berkas privat.'));
    }
  };

  const verifyDoc = async (docId, verificationStatus) => {
    setError('');
    setFeedback('');
    setVerifyingDocId(docId);
    try {
      const res = await adminService.verifyDocument(docId, {
        verification_status: verificationStatus,
        review_notes: docNotes[docId] || '',
      });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setVerifyingDocId(null);
    }
  };

  const submitStatus = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    setFeedback('');
    try {
      const res = await adminService.updateRegistrationStatus(id, {
        status: statusValue,
        notes: statusNotes,
      });
      setReg(res.data);
      setStatusNotes('');
      setFeedback(res.message);
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Memuat detail pendaftar..." />;
  if (error && !reg) return <ErrorState message={error} onRetry={load} />;
  if (!reg) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={ppdbBasePath} className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Pendaftar
        </Link>
        <StatusBadge status={reg.status} />
      </div>

      {error ? <ErrorState message={error} /> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-bold text-sky-700">{reg.registration_number}</p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{reg.full_name}</h1>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Jenjang &amp; Jurusan</dt><dd className="font-semibold text-slate-900">{reg.school_profile?.school_name} {reg.major ? `(${reg.major.name})` : ''}</dd></div>
              <div><dt className="text-slate-500">NISN / NIK</dt><dd className="font-semibold text-slate-900">{reg.nisn} / {reg.nik}</dd></div>
              <div><dt className="text-slate-500">TTL / Gender</dt><dd className="text-slate-800">{reg.birth_place}, {formatDateId(reg.birth_date)} ({reg.gender})</dd></div>
              <div><dt className="text-slate-500">Sekolah Asal</dt><dd className="text-slate-800">{reg.origin_school}</dd></div>
              <div><dt className="text-slate-500">Wali &amp; Kontak</dt><dd className="text-slate-800">{reg.parent_name} ({reg.parent_phone})</dd></div>
              <div><dt className="text-slate-500">Akun Email</dt><dd className="text-slate-800">{reg.user?.email}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Alamat</dt><dd className="text-slate-800">{reg.address}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Verifikasi Dokumen Persyaratan</h2>
            <div className="mt-4 space-y-4">
              {(reg.documents || []).map((doc) => (
                <div key={doc.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900 uppercase">{doc.document_type.replace('_', ' ')}</p>
                      <p className="text-xs text-slate-600">{doc.original_name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={doc.verification_status} />
                      <button type="button" onClick={() => openDocument(doc)} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.99]">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Pratinjau
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={docNotes[doc.id] ?? doc.review_notes ?? ''}
                      onChange={(e) => setDocNotes((n) => ({ ...n, [doc.id]: e.target.value }))}
                      placeholder="Catatan verifikasi/revisi dokumen..."
                      aria-label={`Catatan untuk ${doc.original_name}`}
                      className="min-h-10 flex-1 rounded-lg border border-slate-300 px-3 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={verifyingDocId === doc.id}
                        onClick={() => verifyDoc(doc.id, 'verified')}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60 sm:flex-none"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Valid
                      </button>
                      <button
                        type="button"
                        disabled={verifyingDocId === doc.id}
                        onClick={() => verifyDoc(doc.id, 'revision_needed')}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-lg bg-red-700 px-3 text-xs font-semibold text-white transition-all hover:bg-red-800 active:scale-[0.99] disabled:opacity-60 sm:flex-none"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> Minta Revisi
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {preview ? (
            <section ref={previewRef} className="scroll-mt-24 rounded-2xl border border-sky-200 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">Pratinjau: {preview.name}</p>
                <div className="flex items-center gap-3">
                  <a
                    href={preview.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Buka di Tab Baru
                  </a>
                  <button type="button" onClick={() => setPreview(null)} className="text-xs font-semibold text-sky-700 hover:underline">
                    Tutup Pratinjau
                  </button>
                </div>
              </div>
              {preview.type?.includes('pdf') ? (
                <iframe src={preview.url} title={preview.name} className="h-96 w-full rounded-xl border border-slate-200" />
              ) : (
                <img src={preview.url} alt={preview.name} className="max-h-96 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain" />
              )}
            </section>
          ) : null}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <form noValidate onSubmit={submitStatus} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Keputusan Status Pendaftaran</h2>
            <div>
              <label htmlFor="admin-status" className="block text-sm font-semibold text-slate-800">Status Seleksi</label>
              <select
                id="admin-status"
                aria-invalid={Boolean(getFieldError(fieldErrors, 'status'))}
                value={statusValue}
                onChange={(e) => {
                  setStatusValue(e.target.value);
                  setFieldErrors((prev) => withoutFieldError(prev, 'status'));
                }}
                className={`mt-1 min-h-11 w-full rounded-xl border bg-white px-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'status')))}`}
              >
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                <option value="Sedang Diproses">Sedang Diproses</option>
                <option value="Diterima">Diterima</option>
                <option value="Ditolak">Ditolak</option>
              </select>
              <FieldError message={getFieldError(fieldErrors, 'status')} />
            </div>
            <div>
              <label htmlFor="admin-notes" className="block text-sm font-semibold text-slate-800">Catatan untuk Calon Siswa</label>
              <textarea
                id="admin-notes"
                rows={3}
                aria-invalid={Boolean(getFieldError(fieldErrors, 'notes'))}
                value={statusNotes}
                onChange={(e) => {
                  setStatusNotes(e.target.value);
                  setFieldErrors((prev) => withoutFieldError(prev, 'notes'));
                }}
                placeholder="Mis. berkas lengkap, silakan tunggu pengumuman..."
                className={`mt-1 w-full rounded-xl border p-3 text-sm ${inputBorderClass(Boolean(getFieldError(fieldErrors, 'notes')))}`}
              />
              <FieldError message={getFieldError(fieldErrors, 'notes')} />
            </div>
            <button type="submit" disabled={saving} className="min-h-11 w-full rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60">
              {saving ? 'Menyimpan...' : 'Perbarui Status Pendaftaran'}
            </button>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Riwayat Perubahan Status</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-sky-200 pl-4">
              {(reg.status_histories || []).map((h) => (
                <li key={h.id}>
                  <p className="text-xs text-slate-500">{formatDateId(h.created_at)} • {h.changed_by_user?.name || 'Sistem'}</p>
                  <p className="text-sm font-bold text-slate-900">{h.new_status}</p>
                  {h.notes ? <p className="text-xs text-slate-600">{h.notes}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
