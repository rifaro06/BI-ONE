import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { inputBorderClass } from '../../utils/formValidation';

export function PasswordInput({
  id,
  value,
  onChange,
  hasError = false,
  placeholder = '',
  autoComplete = 'off',
  className = '',
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative mt-1">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={hasError}
        value={value}
        onChange={onChange}
        className={`min-h-11 w-full rounded-xl border pl-3.5 pr-11 text-sm ${inputBorderClass(hasError)} ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
        className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
