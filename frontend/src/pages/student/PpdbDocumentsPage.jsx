import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Upload } from 'lucide-react';
import { ppdbService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, fetchAuthorizedBlobUrl } from '../../services/apiClient';
import { scrollToElement } from '../../utils/scroll';
import { ErrorState, FeedbackBanner, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';
import { PpdbWhatsappReminder } from '../../components/student/PpdbWhatsappReminder';

export function PpdbDocumentsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState('');
  const [loadingPreviewId, setLoadingPreviewId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const previewRef = useRef(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setData(await ppdbService.getMyRegistration());
    } catch {
      setError('Gagal memuat halaman dokumen PPDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (docType, file) => {
    if (!file) return;
    setUploadingType(docType);
    setError('');
    setFeedback('');
    try {
      const res = await ppdbService.uploadDocument(docType, file);
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal mengunggah dokumen.'));
    } finally {
      setUploadingType('');
    }
  };

  useEffect(() => {
    if (!preview) return undefined;
    scrollToElement(previewRef.current, 'start');
    return () => {
      if (preview.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  const handlePreview = async (doc) => {
    setError('');
    setLoadingPreviewId(doc.id);
    try {
      const res = await fetchAuthorizedBlobUrl(`/ppdb/documents/${doc.id}/file`);
      setPreview({ name: doc.original_name, ...res });
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal membuka berkas.'));
    } finally {
      setLoadingPreviewId(null);
    }
  };

  if (loading) return <LoadingState message="Memuat status dokumen..." />;

  const reg = data?.registration;
  const catalog = data?.document_catalog || [];
  const docs = reg?.documents || [];
  const requiredItems = catalog.filter((item) => item.required);
  const uploadedRequiredCount = requiredItems.filter((item) =>
    docs.some((d) => d.document_type === item.type),
  ).length;
  const progressPct = requiredItems.length
    ? Math.round((uploadedRequiredCount / requiredItems.length) * 100)
    : 0;

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Dokumen Persyaratan PPDB</h1>
            <p className="mt-1 text-sm text-slate-600">
              Unggah berkas dalam format PDF, JPG, JPEG, atau PNG (maksimal 2 MB per berkas). Dokumen disimpan secara privat.
            </p>
          </div>
          {reg ? (
            <div className="flex flex-wrap gap-2">
              <Link
                to="/siswa/formulir"
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Kembali ke Formulir
              </Link>
              <Link
                to="/siswa/pengumuman"
                className="inline-flex min-h-10 items-center rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100"
              >
                Ringkasan &amp; Cetak
              </Link>
            </div>
          ) : null}
        </div>

        {reg && requiredItems.length > 0 ? (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700">Kelengkapan Berkas Wajib</span>
              <span className={uploadedRequiredCount === requiredItems.length ? 'text-emerald-800' : 'text-sky-800'}>
                {uploadedRequiredCount} dari {requiredItems.length} terunggah ({progressPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      {!reg ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <p className="font-bold">Simpan Draf Formulir Terlebih Dahulu</p>
          <p className="mt-1 text-sm">
            Anda perlu menyimpan draf biodata di Formulir PPDB sebelum dapat mengunggah dokumen persyaratan.
          </p>
          <Link to="/siswa/formulir" className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-amber-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-900">
            Buka Formulir PPDB
          </Link>
        </div>
      ) : null}

      {error ? <ErrorState message={error} /> : null}
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback('')} />

      {reg ? (
        <div className="space-y-6">
          <div className="grid gap-4 xl:grid-cols-2">
          {catalog.map((item) => {
            const doc = docs.find((d) => d.document_type === item.type);
            const busy = uploadingType === item.type;
            const locked = ['Diterima', 'Ditolak'].includes(reg.status);

            return (
              <div key={item.type} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">{item.label}</h2>
                    {item.required ? (
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-900">Wajib</span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">Opsional</span>
                    )}
                    <StatusBadge status={doc ? doc.verification_status : 'draft'} />
                  </div>
                  <p className="text-xs text-slate-600">
                    {doc ? `${doc.original_name} • Diunggah ${formatDateId(doc.uploaded_at)}` : 'Belum ada file diunggah.'}
                  </p>
                  {doc?.review_notes ? (
                    <p className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800">
                      Catatan revisi: {doc.review_notes}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {doc ? (
                    <button
                      type="button"
                      disabled={loadingPreviewId === doc.id}
                      onClick={() => handlePreview(doc)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      {loadingPreviewId === doc.id ? 'Membuka...' : 'Lihat File'}
                    </button>
                  ) : null}
                  {!locked ? (
                    <label
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99] ${
                        busy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                      }`}
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>{busy ? 'Mengunggah...' : doc ? 'Ganti File' : 'Pilih & Unggah'}</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        disabled={busy}
                        onChange={(e) => {
                          handleUpload(item.type, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </label>
                  ) : null}
                </div>
              </div>
            );
          })}
          </div>

          {preview ? (
            <section ref={previewRef} className="scroll-mt-24 rounded-2xl border border-sky-200 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">Pratinjau Berkas: {preview.name}</p>
                <div className="flex items-center gap-3">
                  <a
                    href={preview.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Buka di Tab Baru
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="text-xs font-semibold text-sky-700 hover:underline"
                  >
                    Tutup Pratinjau
                  </button>
                </div>
              </div>
              {preview.type?.includes('pdf') ? (
                <iframe src={preview.url} title={preview.name} className="h-96 w-full rounded-xl border border-slate-200" />
              ) : (
                <img
                  src={preview.url}
                  alt={preview.name}
                  className="max-h-96 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                />
              )}
            </section>
          ) : null}

          <PpdbWhatsappReminder
            registration={reg}
            user={user}
            profiles={data?.school_profiles || []}
          />
        </div>
      ) : null}
    </div>
  );
}
