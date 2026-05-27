export type RawNumberString = string;

const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const arDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toEnDigits(str: string): string {
  let s = str;
  faDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  arDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  return s;
}

function toFaDigits(str: string): string {
  return str.replace(/\d/g, (d) => faDigits[Number(d)]);
}

/**
 * raw(form) -> display(input)
 * - فقط ظاهر: جداکننده هزارگان + فارسی کردن ارقام
 * - اعشار بدون تغییر نگه داشته می‌شود
 */
export function transformValue(raw: unknown): string {
  if (raw == null) return '';
  const value = String(raw);
  if (value === '') return '';

  const sign = value.startsWith('-') ? '-' : '';
  const abs = sign ? value.slice(1) : value;

  const [intRaw, fracRaw] = abs.split('.');

  // اگر کاربر '.' را اول زده باشد intRaw می‌تواند خالی باشد
  const intPart = (intRaw && intRaw.replace(/^0+(?=\d)/, '')) || '0';
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // اگر نقطه وجود داشته، همان را نگه می‌داریم (حتی اگر frac خالی باشد: "12.")
  const displayEn = fracRaw !== undefined ? `${sign}${grouped}.${fracRaw}` : `${sign}${grouped}`;

  return toFaDigits(displayEn);
}

/**
 * display(input) -> raw(form)
 * - تبدیل فارسی/عربی به انگلیسی
 * - حذف جداکننده‌ها
 * - اجازه حالت‌های میانی تایپ: '', '-', '.', '0.'
 */
export function transformValueOnChange(displayValue: string): RawNumberString {
  if (displayValue == null) return '';

  let s = toEnDigits(String(displayValue)).trim();

  // حذف جداکننده‌ها و فاصله‌ها
  s = s.replace(/,/g, '').replace(/٬/g, '').replace(/\s+/g, '');

  if (s === '') return '';
  if (s === '-') return '-';

  // فقط یک - در ابتدا
  s = s.replace(/(?!^)-/g, '');

  // فقط یک نقطه
  const parts = s.split('.');
  if (parts.length > 2) s = `${parts[0]}.${parts.slice(1).join('')}`;

  // فقط کاراکترهای مجاز
  s = s.replace(/[^\d.-]/g, '');

  // حالت شروع با اعشار
  if (s === '.') return '0.';

  // قرارداد raw: -?\d*(\.\d*)?
  if (!/^-?\d*(\.\d*)?$/.test(s)) {
    const m = s.match(/^-?\d*(?:\.\d*)?/);
    return m?.[0] ?? '';
  }

  return s;
}

/**
 * blur: نرمال‌سازی سبک
 * - '-' یا '' => ''
 * - '12.' => '12'
 * - صفرهای ابتدای بخش صحیح حذف (ولی 0.xxx حفظ)
 */
export function transformValueOnBlur(displayValue: string): RawNumberString {
  let raw = transformValueOnChange(displayValue);

  if (raw === '' || raw === '-') return '';
  if (raw.endsWith('.')) raw = raw.slice(0, -1);

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const [i, f] = abs.split('.');
  const ni = i.replace(/^0+(?=\d)/, '') || '0';

  return f !== undefined ? `${sign}${ni}.${f}` : `${sign}${ni}`;
}
