export type InputNumberValue = string | number | null | undefined;

const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const arDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toEnDigits(str: string): string {
  let s = str;
  faDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  arDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  return s;
}

/**
 * ورودی را به decimal string تمیز برای API تبدیل می‌کند (بدون تغییر واحد).
 * - جداکننده‌ها حذف می‌شوند
 * - فقط فرمت کامل قبول می‌شود: ^-?\d+(\.\d+)?$
 * - اگر نامعتبر: '' یا null (اختیاری)
 */
export function toRawDecimalString(
  value: InputNumberValue,
  opts?: { returnNullOnEmpty?: boolean }
): string | null {
  const { returnNullOnEmpty = true } = opts ?? {};
  if (value == null) return returnNullOnEmpty ? null : '';

  let s = toEnDigits(String(value)).trim();
  if (!s) return returnNullOnEmpty ? null : '';

  s = s.replace(/,/g, '').replace(/٬/g, '').replace(/\s+/g, '');

  if (!/^-?\d+(\.\d+)?$/.test(s)) return returnNullOnEmpty ? null : '';
  return s;
}

/**
 * کنترل precision برای API بدون float:
 * - mode: 'truncate' (پیشنهادی برای مالی) یا 'round'
 * - به صورت string-based
 */
export function setDecimalPrecision(
  raw: string,
  precision: number,
  mode: 'truncate' | 'round' = 'truncate'
): string {
  if (precision < 0) return raw;

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const [i, f = ''] = abs.split('.');
  if (precision === 0) return sign + i; // اعشار حذف

  if (mode === 'truncate') {
    const cut = f.slice(0, precision);
    return sign + (cut ? `${i}.${cut}` : i);
  }

  // round (نیم‌بالا) با string:
  const frac = f.padEnd(precision + 1, '0');
  const head = frac.slice(0, precision);
  const next = frac[precision]; // رقم بعدی

  let roundedHead = head;
  let carry = next >= '5';

  if (carry) {
    // جمع 1 به head
    const arr = head.split('').map((c) => c.charCodeAt(0) - 48);
    for (let idx = arr.length - 1; idx >= 0; idx--) {
      const v = arr[idx] + 1;
      if (v <= 9) {
        arr[idx] = v;
        carry = false;
        break;
      }
      arr[idx] = 0;
    }
    roundedHead = arr.map(String).join('');
  }

  let intPart = i;
  if (carry) {
    // overflow از اعشار به صحیح
    const arr = i.split('').map((c) => c.charCodeAt(0) - 48);
    for (let idx = arr.length - 1; idx >= 0; idx--) {
      const v = arr[idx] + 1;
      if (v <= 9) {
        arr[idx] = v;
        carry = false;
        break;
      }
      arr[idx] = 0;
    }
    intPart = carry ? '1' + arr.map(String).join('') : arr.map(String).join('');
  }

  return sign + `${intPart}.${roundedHead}`;
}
