import { toEnglishDigits } from '../number/digits';

// Card / SHEBA number normalization and display formatting.

/** Normalize to English digits and strip every non-digit character. */
const onlyDigits = (value: string | null | undefined): string =>
  toEnglishDigits((value ?? '').trim()).replace(/[^0-9]/g, '');

// CARD
export const normalizeCardNumber = (value: string | null | undefined) =>
  onlyDigits(value).slice(0, 16);

export const formatCardNumber = (value: string | null | undefined) => {
  const digits = normalizeCardNumber(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

// SHEBA (بدون IR)
export const normalizeShebaNumber = (value: string | null | undefined) =>
  onlyDigits(value).slice(0, 24);

/**
 * Convert a sheba number into the API/backend form (`IR` + 24 digits).
 *
 * The input may already carry the `IR` prefix, spaces, or Persian/Arabic digits —
 * it is normalized first, so this is safe to call on raw form values, backend
 * responses, or partially-typed input. Returns `''` when there are no digits.
 */
export const toApiShebaNumber = (value: string | null | undefined) => {
  const digits = normalizeShebaNumber(value);
  return digits ? `IR${digits}` : '';
};

export const formatShebaNumber = (value: string | null | undefined) => {
  const digits = normalizeShebaNumber(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};
