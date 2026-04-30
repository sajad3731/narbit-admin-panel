// src/utils/bank-format.ts

const toEnglishDigits = (input: string) =>
  input
    // Persian ۰۱۲۳۴۵۶۷۸۹
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    // Arabic ٠١٢٣٤٥٦٧٨٩
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

export const normalizeDigits = (value: string | null | undefined) => {
  const v = toEnglishDigits((value ?? '').trim());
  return v.replace(/[^0-9]/g, ''); // اینجا - و فاصله و ... حذف می‌شن
};

// CARD
export const normalizeCardNumber = (value: string | null | undefined) =>
  normalizeDigits(value).slice(0, 16);

export const formatCardNumber = (value: string | null | undefined) => {
  const digits = normalizeCardNumber(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

// SHEBA (بدون IR)
export const normalizeShebaNumber = (value: string | null | undefined) =>
  normalizeDigits(value).slice(0, 24);

export const formatShebaNumber = (value: string | null | undefined) => {
  const digits = normalizeShebaNumber(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};
