import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileWarning, Info, Loader2, RefreshCw, X } from 'lucide-react';

const STATUS_STYLE = {
  Diterima: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: CheckCircle2 },
  Terverifikasi: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: CheckCircle2 },
  verified: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: CheckCircle2 },
  published: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: CheckCircle2 },
  active: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: CheckCircle2 },
  'Menunggu Verifikasi': { bg: 'bg-amber-100 text-amber-900 border-amber-200', icon: Clock },
  'Sedang Diproses': { bg: 'bg-sky-100 text-sky-900 border-sky-200', icon: Info },
  pending: { bg: 'bg-amber-100 text-amber-900 border-amber-200', icon: Clock },
  upcoming: { bg: 'bg-sky-100 text-sky-900 border-sky-200', icon: Info },
  ongoing: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: CheckCircle2 },
  'Perlu Perbaikan': { bg: 'bg-red-100 text-red-900 border-red-200', icon: FileWarning },
  revision_needed: { bg: 'bg-red-100 text-red-900 border-red-200', icon: FileWarning },
  Ditolak: { bg: 'bg-red-100 text-red-900 border-red-200', icon: AlertCircle },
  draft: { bg: 'bg-slate-100 text-slate-800 border-slate-300', icon: Info },
  inactive: { bg: 'bg-slate-100 text-slate-800 border-slate-300', icon: Info },
};

const LABEL_MAP = {
  verified: 'Terverifikasi',
  pending: 'Menunggu Review',
  revision_needed: 'Perlu Perbaikan',
  published: 'Terbit',
  draft: 'Draf',
  active: 'Aktif',
  inactive: 'Nonaktif',
  upcoming: 'Akan Datang',
  ongoing: 'Berlangsung',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export function StatusBadge({ status }) {
  const conf = STATUS_STYLE[status] || STATUS_STYLE.draft;
  const Icon = conf.icon;
  const text = LABEL_MAP[status] || status;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${conf.bg}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

export function LoadingState({ message = 'Memuat data...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-sky-700" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-slate-700">{message}</p>
    </div>
  );
}

export function EmptyState({ title = 'Belum ada data', description = 'Data belum tersedia saat ini.', action }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="text-base font-semibold text-slate-900">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message = 'Gagal memuat data.', onRetry }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
        <div className="flex-1">
          <p className="text-sm font-semibold">Terjadi Kendala</p>
          <p className="mt-1 text-sm text-red-800">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800 active:scale-[0.99]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Coba Lagi
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function FeedbackBanner({ message, onDismiss }) {
  useEffect(() => {
    if (!message || !onDismiss) return undefined;
    const timer = setTimeout(() => onDismiss(), 6000);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-panel-in flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
    >
      <div className="flex items-start gap-2.5">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-emerald-800 transition-colors hover:bg-emerald-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = 'Ya, Lanjutkan', danger = false, loading = false, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, loading, onCancel]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div className="animate-panel-in w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h3 id="confirm-modal-title" className="text-lg font-bold text-slate-900">
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Tutup dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-all active:scale-[0.99] disabled:opacity-60 ${
              danger ? 'bg-red-700 hover:bg-red-800' : 'bg-sky-700 hover:bg-sky-800'
            }`}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FieldError({ message, id }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function formatDateId(dateValue) {
  if (!dateValue) return '-';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}
