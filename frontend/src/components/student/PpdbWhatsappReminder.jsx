import { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import {
  buildPpdbWhatsAppMessage,
  buildWhatsAppUrl,
  getPpdbReadiness,
} from '../../utils/whatsapp';

export function PpdbWhatsappReminder({ registration, user, profiles = [] }) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  if (!registration) return null;

  const matchedProfile =
    registration.school_profile ||
    profiles.find((p) => String(p.id) === String(registration.school_profile_id));

  const hydratedReg = {
    ...registration,
    school_profile: matchedProfile || registration.school_profile,
  };

  const targetPhone = matchedProfile?.phone || '';
  const unitLabel = matchedProfile?.school_level ? `Unit ${matchedProfile.school_level}` : 'Panitia PPDB';
  const message = buildPpdbWhatsAppMessage(hydratedReg, user);
  const waUrl = buildWhatsAppUrl(targetPhone, message);
  const { biodataReady, requiredUploadedCount, requiredTotal, allRequiredDocsReady } =
    getPpdbReadiness(hydratedReg);

  const isReadyToRemind = biodataReady && allRequiredDocsReady;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="@container rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6 no-print">
      <div className="flex flex-col justify-between gap-4 @2xl:flex-row @2xl:items-center">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Konfirmasi WhatsApp ke Admin
            </span>
            <span className="text-xs font-semibold text-slate-600">
              {unitLabel} {targetPhone ? `(${targetPhone})` : ''}
            </span>
          </div>

          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            Kirim Pengingat Verifikasi PPDB ke Panitia Sekolah
          </h2>
          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            {isReadyToRemind
              ? 'Biodata dan 4 dokumen wajib Anda sudah lengkap. Anda dapat langsung mengirim pesan pengingat konfirmasi ke WhatsApp Admin PPDB.'
              : `Status saat ini: biodata ${biodataReady ? 'lengkap' : 'belum lengkap'}, dokumen wajib ${requiredUploadedCount}/${requiredTotal} terunggah. Anda tetap dapat menghubungi Admin atau melengkapi berkas terlebih dahulu.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 @2xl:shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            {showPreview ? 'Tutup Pratinjau' : 'Lihat Pesan'}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Pesan Disalin' : 'Salin Pesan'}
          </button>

          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kirim via WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <span className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">
              Nomor WhatsApp unit belum tersedia
            </span>
          )}
        </div>
      </div>

      {showPreview ? (
        <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-emerald-200 bg-white p-4 font-sans text-xs leading-relaxed text-slate-800">
          {message}
        </pre>
      ) : null}
    </section>
  );
}
