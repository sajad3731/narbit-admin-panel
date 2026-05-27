export type InputNumberValue = string | number | null | undefined;

const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const arDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toEnDigits(str: string): string {
  let s = str;
  faDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  arDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  return s;
}

export function toRawNumericString(value: InputNumberValue): string {
  if (value == null) return '';
  let s = toEnDigits(String(value)).trim();
  if (!s) return '';

  // حذف جداکننده‌ها
  s = s.replace(/,/g, '').replace(/٬/g, '').replace(/\s+/g, '');

  // در API بهتره سخت‌گیر باشیم (عدد کامل)
  if (!/^-?\d+(\.\d+)?$/.test(s)) return '';
  return s;
}

/**
 * تومان -> ریال (×10) بدون float
 * خروجی string برای ارسال به بک‌اند (ایمن‌تر)
 * precision معمولاً 0 (ریال اعشار ندارد)، ولی قابل تنظیم است.
 */
export function tomanToRialString(
  value: InputNumberValue,
  opts?: { precision?: number; returnNullOnEmpty?: boolean }
): string | null {
  const { precision = 0, returnNullOnEmpty = true } = opts ?? {};
  const raw = toRawNumericString(value);
  if (!raw) return returnNullOnEmpty ? null : '';

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const [i, f = ''] = abs.split('.');
  const digits = i + f; // بدون نقطه
  const scale = f.length;

  // ×10: افزودن یک صفر
  const digits10 = digits + '0';
  const newScale = Math.max(scale - 1, 0);

  let rial: string;
  if (newScale === 0) {
    rial = digits10;
  } else {
    const cut = digits10.length - newScale;
    rial = `${digits10.slice(0, cut)}.${digits10.slice(cut)}`;
  }

  rial = truncateDecimal(rial, precision);
  rial = normalizeLeadingZeros(rial);

  return sign + rial;
}

function truncateDecimal(numStr: string, precision: number): string {
  if (precision <= 0) return numStr.split('.')[0];
  const [i, f = ''] = numStr.split('.');
  const cut = f.slice(0, precision);
  return cut ? `${i}.${cut}` : i;
}

function normalizeLeadingZeros(s: string): string {
  const [i, f] = s.split('.');
  const ni = i.replace(/^0+(?=\d)/, '') || '0';
  return f !== undefined ? `${ni}.${f}` : ni;
}

/**
 * ریال -> تومان (÷10) بدون float
 * خروجی string
 */
export function rialToTomanString(
  value: InputNumberValue,
  opts?: { precision?: number; returnNullOnEmpty?: boolean }
): string | null {
  const { precision = 0, returnNullOnEmpty = true } = opts ?? {};
  const raw = toRawNumericString(value);
  if (!raw) return returnNullOnEmpty ? null : '';

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const [i, f = ''] = abs.split('.');
  const digits = (i + f).replace(/^0+(?=\d)/, '') || '0';
  const scale = f.length;

  // ÷10  => scale + 1
  const newScale = scale + 1;

  // نقطه را از راست newScale رقم جدا کن
  let out: string;
  if (newScale === 0) {
    out = digits;
  } else {
    const pad = Math.max(newScale - digits.length, 0);
    const d = '0'.repeat(pad) + digits;
    const cut = d.length - newScale;
    out = `${d.slice(0, cut) || '0'}.${d.slice(cut)}`;
  }

  out = truncateDecimal(out, precision);
  out = normalizeLeadingZeros(out);
  return sign + out;
}
