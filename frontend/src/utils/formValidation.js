const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHAR_PATTERN = /^[0-9+\-\s()]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim());
}

export function sanitizeDigits(value, maxLength) {
  const digits = String(value || '').replace(/\D+/g, '');
  return maxLength ? digits.slice(0, maxLength) : digits;
}

export function sanitizePhoneInput(value, { allowFormatting = false, maxLength = 16 } = {}) {
  const raw = String(value || '');
  if (allowFormatting) {
    return raw.replace(/[^0-9+\-\s()]/g, '').slice(0, maxLength);
  }
  const hasLeadingPlus = raw.trimStart().startsWith('+');
  const digits = raw.replace(/\D+/g, '');
  const formatted = hasLeadingPlus ? `+${digits}` : digits;
  return maxLength ? formatted.slice(0, maxLength) : formatted;
}

export function validatePhoneNumber(
  value,
  { required = false, label = 'Nomor WhatsApp', requiredMessage } = {},
) {
  const cleaned = String(value || '').trim();
  if (!cleaned) {
    return required ? requiredMessage || `${label} wajib diisi.` : '';
  }
  if (!PHONE_CHAR_PATTERN.test(cleaned)) {
    return `${label} hanya boleh berisi angka.`;
  }
  const digits = cleaned.replace(/\D+/g, '');
  if (digits.length < 8) {
    return `${label} minimal 8 digit angka.`;
  }
  if (digits.length > 15) {
    return `${label} maksimal 15 digit angka.`;
  }
  return '';
}

export function getFieldError(fieldErrors, field) {
  if (!fieldErrors || !fieldErrors[field]) return '';
  const value = fieldErrors[field];
  if (Array.isArray(value)) return value[0] || '';
  return String(value);
}

export function inputBorderClass(hasError) {
  return hasError
    ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-200'
    : 'border-slate-300 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100';
}

export function validateRules(validators) {
  const errors = {};
  Object.entries(validators).forEach(([field, check]) => {
    const message = check();
    if (message) {
      errors[field] = message;
    }
  });
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function withoutFieldError(fieldErrors, field) {
  if (!fieldErrors || !fieldErrors[field]) return fieldErrors;
  const next = { ...fieldErrors };
  delete next[field];
  return next;
}
