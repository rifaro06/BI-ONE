import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { ppdbService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';
import { PpdbWhatsappReminder } from '../../components/student/PpdbWhatsappReminder';

export function StudentAnnouncementPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ppdbService
      .getSummary()
      .then((res) => setSummary(res))
      .catch(() => setSummary(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Memuat ringkasan pendaftaran..." />;
  if (!summary) {
    return (
      <EmptyState
        title="Belum ada ringkasan pendaftaran"
        description="Isi formulir PPDB Anda terlebih dahulu untuk melihat bukti pendaftaran."
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between no-print">
        <h1 className="text-2xl font-extrabold text-slate-900">Ringkasan &amp; Pengumuman PPDB</h1>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Cetak Bukti Pendaftaran
        </button>
      </div>

      <div className="rounded-2xl border border-slate-300 bg-white p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <img src="/images/logo-sekolah.png" alt="Logo Bina Ikhwani" className="h-12 w-12 rounded-lg border border-slate-200 p-1" />
            <div>
              <p className="text-lg font-extrabold text-slate-900">{summary.school_profile?.school_name}</p>
              <p className="text-xs text-slate-600">Bukti Pendaftaran PPDB • {summary.batch}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-500">Nomor Pendaftaran</p>
            <p className="text-base font-extrabold text-sky-800">{summary.registration_number || 'DRAF'}</p>
            <div className="mt-1"><StatusBadge status={summary.status} /></div>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Nama Lengkap</dt><dd className="font-semibold text-slate-900">{summary.full_name}</dd></div>
          <div><dt className="text-slate-500">NISN / NIK</dt><dd className="font-semibold text-slate-900">{summary.nisn || '-'} / {summary.nik || '-'}</dd></div>
          <div><dt className="text-slate-500">Jenjang Pilihan</dt><dd className="font-semibold text-slate-900">{summary.school_profile?.school_level} {summary.major ? `— ${summary.major.name}` : ''}</dd></div>
          <div><dt className="text-slate-500">Sekolah Asal</dt><dd className="font-semibold text-slate-900">{summary.origin_school || '-'}</dd></div>
          <div><dt className="text-slate-500">Orang Tua / Wali</dt><dd className="font-semibold text-slate-900">{summary.parent_name || '-'} ({summary.parent_phone || '-'})</dd></div>
          <div><dt className="text-slate-500">Tanggal Kirim</dt><dd className="font-semibold text-slate-900">{formatDateId(summary.submitted_at)}</dd></div>
        </dl>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="text-sm font-bold text-slate-900">Kelengkapan Dokumen ({summary.documents?.length || 0})</p>
          <ul className="mt-2 space-y-1 text-xs text-slate-700">
            {(summary.documents || []).map((d) => (
              <li key={d.id} className="flex justify-between">
                <span>{d.document_type.toUpperCase()} — {d.original_name}</span>
                <span className="font-semibold">{d.verification_status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <PpdbWhatsappReminder registration={summary} user={user} />
    </div>
  );
}
