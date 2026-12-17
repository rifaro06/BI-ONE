import { useRef, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { FieldError } from './UI';

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function matchesAccept(file, accept) {
  if (!accept) return true;
  const rules = accept
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const fileName = String(file.name || '').toLowerCase();
  const mime = String(file.type || '').toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith('.')) {
      return fileName.endsWith(rule);
    }
    if (rule.endsWith('/*')) {
      const prefix = rule.slice(0, -1);
      return mime.startsWith(prefix);
    }
    return mime === rule;
  });
}

function readableExtensions(accept) {
  if (!accept) return '';
  return accept
    .split(',')
    .map((item) => item.trim().replace(/^\./, '').toUpperCase())
    .filter(Boolean)
    .join(', ');
}

export function FileDropzone({
  id,
  label,
  accept = '.jpg,.jpeg,.png,.webp',
  maxSizeMb = 2,
  file = null,
  onFileSelect,
  disabled = false,
  loading = false,
  compact = false,
  actionLabel = 'Seret & lepas file ke sini, atau klik untuk memilih',
  helperText,
  error = '',
}) {
  const inputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  const combinedError = error || localError;
  const isBusy = disabled || loading;

  const handleFiles = (fileList) => {
    const picked = fileList?.[0];
    if (!picked) return;

    if (!matchesAccept(picked, accept)) {
      const extText = readableExtensions(accept);
      setLocalError(
        extText ? `Format file tidak sesuai. Gunakan ${extText}.` : 'Format file tidak didukung.',
      );
      return;
    }

    if (maxSizeMb && picked.size > maxSizeMb * 1024 * 1024) {
      setLocalError(`Ukuran file melebihi batas maksimal ${maxSizeMb} MB.`);
      return;
    }

    setLocalError('');
    onFileSelect?.(picked);
  };

  const openPicker = () => {
    if (isBusy) return;
    inputRef.current?.click();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isBusy) return;
    dragDepthRef.current += 1;
    if (e.dataTransfer?.items?.length || e.dataTransfer?.types?.includes('Files')) {
      setDragging(true);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isBusy) return;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setDragging(false);
    if (isBusy) return;
    handleFiles(e.dataTransfer?.files);
  };

  const defaultHelper =
    helperText ||
    `Format ${readableExtensions(accept) || 'file'} • Maks. ${maxSizeMb} MB`;

  const stateClasses = combinedError
    ? 'border-red-400 bg-red-50/40 hover:border-red-500'
    : dragging
      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200'
      : 'border-slate-300 bg-slate-50/60 hover:border-sky-500 hover:bg-sky-50/40';

  return (
    <div>
      {label ? (
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
          {label}
        </label>
      ) : null}

      <div
        role="button"
        tabIndex={isBusy ? -1 : 0}
        aria-disabled={isBusy}
        aria-invalid={Boolean(combinedError)}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group rounded-xl border-2 border-dashed transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          compact ? 'px-3.5 py-3' : 'px-4 py-4'
        } ${isBusy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${stateClasses}`}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          disabled={isBusy}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
          tabIndex={-1}
        />

        <div className="flex items-center gap-3">
          <span
            className={`flex shrink-0 items-center justify-center rounded-xl transition-colors ${
              compact ? 'h-9 w-9' : 'h-10 w-10'
            } ${
              dragging
                ? 'bg-sky-700 text-white'
                : 'bg-sky-100 text-sky-700 group-hover:bg-sky-200'
            }`}
          >
            <Upload className={compact ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800">
              {loading
                ? 'Sedang mengunggah berkas...'
                : dragging
                  ? 'Lepaskan file di sini sekarang'
                  : actionLabel}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{defaultHelper}</p>
          </div>
        </div>

        {file ? (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-900">
            <span className="flex min-w-0 items-center gap-1.5 font-medium">
              <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span className="truncate">{file.name}</span>
              <span className="shrink-0 text-[11px] text-emerald-700">({formatBytes(file.size)})</span>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLocalError('');
                onFileSelect?.(null);
              }}
              aria-label="Hapus file terpilih"
              className="rounded p-0.5 text-emerald-800 transition-colors hover:bg-emerald-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <FieldError message={combinedError} />
    </div>
  );
}
