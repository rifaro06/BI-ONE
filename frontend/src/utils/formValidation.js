const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim());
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
