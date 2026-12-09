import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Upload } from 'lucide-react';
import { ppdbService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, fetchAuthorizedBlobUrl } from '../../services/apiClient';
import { ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';
import { PpdbWhatsappReminder } from '../../components/student/PpdbWhatsappReminder';

export function PpdbDocumentsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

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

  const handlePreview = async (documentId) => {
    try {
      const { url } = await fetchAuthorizedBlobUrl(`/ppdb/documents/${documentId}/file`);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(extractErrorMessage(err, 'Gagal membuka berkas.'));
    }
  };

  if (loading) return <LoadingState message="Memuat status dokumen..." />;

  const reg = data?.registration;
  const catalog = data?.document_catalog || [];
  const docs = reg?.documents || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Dokumen Persyaratan PPDB</h1>
        <p className="mt-1 text-sm text-slate-600">
          Unggah berkas dalam format PDF, JPG, JPEG, atau PNG (maksimal 2 MB per berkas). Dokumen disimpan secara privat.
        </p>
      </div>

      {!reg ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <p className="font-bold">Simpan Draf Formulir Terlebih Dahulu</p>
          <p className="mt-1 text-sm">
            Anda perlu menyimpan draf biodata di Formulir PPDB sebelum dapat mengunggah dokumen persyaratan.
          </p>
          <Link to="/siswa/formulir" className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-amber-800 px-4 py-2 text-xs font-semibold text-white">
            Buka Formulir PPDB
          </Link>
        </div>
      ) : null}

      {error ? <ErrorState message={error} /> : null}
      {feedback ? (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {feedback}
        </div>
      ) : null}

      {reg ? (
        <div className="space-y-4">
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
                      onClick={() => handlePreview(doc.id)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      Lihat File
                    </button>
                  ) : null}
                  {!locked ? (
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800">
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
