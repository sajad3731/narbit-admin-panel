import type { InputNumberValue } from './types';

import { toEnglishDigits } from './digits';

// String-based decimal handling (no float) so financial precision is preserved.

/**
 * نماد علمی (مثل "0E-18" یا "1.5e-3" یا "2E5") را به رشته اعشاری ساده تبدیل می‌کند.
 * - اگر ورودی نماد علمی نباشد، بدون تغییر برگردانده می‌شود.
 * - تبدیل کاملاً string-based است (بدون float) تا دقت مالی حفظ شود.
 *   مثال: "0E-18" -> "0.000000000000000000", "1.5E-3" -> "0.0015", "2E5" -> "200000"
 */
export function expandScientificNotation(input: string): string {
  const m = input.match(/^([+-]?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/);
  if (!m) return input;

  const intPart = m[2];
  const fracPart = m[3] ?? '';
  const exp = parseInt(m[4], 10);

  const digits = intPart + fracPart;
  // علامت منفی فقط وقتی معنا دارد که عدد واقعاً غیرصفر باشد (جلوگیری از "-0")
  const sign = m[1] === '-' && /[1-9]/.test(digits) ? '-' : '';

  // جای نقطه اعشار از ابتدای رشته‌ی digits بعد از اعمال توان
  const pointPos = intPart.length + exp;

  let result: string;
  if (pointPos <= 0) {
    result = `0.${'0'.repeat(-pointPos)}${digits}`;
  } else if (pointPos >= digits.length) {
    result = digits + '0'.repeat(pointPos - digits.length);
  } else {
    result = `${digits.slice(0, pointPos)}.${digits.slice(pointPos)}`;
  }

  return sign + result;
}

/**
 * ورودی را به decimal string تمیز برای API تبدیل می‌کند (بدون تغییر واحد).
 * - جداکننده‌ها حذف می‌شوند
 * - نماد علمی (مثل "0E-18") به اعشار ساده باز می‌شود
 * - فقط فرمت کامل قبول می‌شود: ^-?\d+(\.\d+)?$
 * - اگر نامعتبر: '' یا null (اختیاری)
 */
export function toRawDecimalString(
  value: InputNumberValue | bigint,
  opts?: { returnNullOnEmpty?: boolean }
): string | null {
  const { returnNullOnEmpty = true } = opts ?? {};
  if (value == null) return returnNullOnEmpty ? null : '';

  let s = toEnglishDigits(String(value)).trim();
  if (!s) return returnNullOnEmpty ? null : '';

  s = s.replace(/,/g, '').replace(/٬/g, '').replace(/\s+/g, '');
  s = expandScientificNotation(s);

  if (!/^-?\d+(\.\d+)?$/.test(s)) return returnNullOnEmpty ? null : '';
  return s;
}

/**
 * truncate به سمت صفر و خروجی integer-string نرمال.
 * نامعتبر => null
 */
export function toTruncatedIntStringOrNull(value: string | number | bigint): string | null {
  const raw = toRawDecimalString(value, { returnNullOnEmpty: false });
  if (!raw) return null;

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const intPart = abs.split('.')[0]; // truncate فوری
  if (!intPart || !/^\d+$/.test(intPart)) return null;

  const normalized = intPart.replace(/^0+(?=\d)/, '') || '0';
  // Anything that truncates to zero is plain zero — never "-0".
  return normalized === '0' ? '0' : sign + normalized;
}

/**
 * جمع دو رشته‌ی عدد صحیح نامنفی (بدون علامت) به صورت string-based.
 * پایه‌ی گرد کردن و جمع اعشاری است تا هیچ‌کدام به BigInt/float وابسته نباشند.
 */
function addIntegerStrings(left: string, right: string): string {
  const a = left.split('').map((c) => c.charCodeAt(0) - 48);
  const b = right.split('').map((c) => c.charCodeAt(0) - 48);
  const out: number[] = [];
  let carry = 0;

  while (a.length || b.length || carry) {
    const sum = (a.pop() ?? 0) + (b.pop() ?? 0) + carry;
    out.unshift(sum % 10);
    carry = sum >= 10 ? 1 : 0;
  }

  return out.join('').replace(/^0+(?=\d)/, '') || '0';
}

/**
 * کنترل precision برای API بدون float:
 * - می‌تواند تعداد ارقام اعشار (مثلاً 4) یا مقدار Step (مثلاً "0.0001" یا "1E-8" یا "1") را بگیرد.
 * - mode: 'truncate' (پیشنهادی برای مالی) یا 'round'
 * - به صورت string-based
 */
export function setDecimalPrecision(
  raw: string,
  precision: number | string,
  mode: 'truncate' | 'round' = 'truncate'
): string {
  // محاسبه تعداد ارقام اعشار بر اساس مقدار precision وارد شده
  let decimalCount = 0;
  if (typeof precision === 'number' && Number.isInteger(precision)) {
    // اگر ورودی عدد صحیح بود (رفتار قبلی، مثلاً پاس دادن عدد 4 برای 4 رقم اعشار)
    decimalCount = precision;
  } else {
    // اگر ورودی از نوع رشته (مثل "0.0001" یا "1E-8" یا "1") یا عدد اعشاری (مثل 0.01) بود
    // از تابع خودت برای باز کردن نمادهای علمی و گرفتن یک رشته تمیز استفاده می‌کنیم
    const stepStr = toRawDecimalString(precision, { returnNullOnEmpty: false }) || '';
    const [, frac = ''] = stepStr.split('.');
    decimalCount = frac.length;
  }

  if (decimalCount < 0) return raw;

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const [i, f = ''] = abs.split('.');
  if (decimalCount === 0) {
    // اعشار کامل حذف می‌شود (مثل زمانی که precision برابر "1" باشد).
    // در حالت round اولین رقم اعشار تعیین می‌کند که به بالا گرد شود یا نه —
    // بدون این، mode نادیده گرفته می‌شد و همیشه truncate اتفاق می‌افتاد.
    if (mode === 'round' && f && f[0] >= '5') {
      return sign + addIntegerStrings(i, '1');
    }
    return sign + i;
  }

  if (mode === 'truncate') {
    const cut = f.slice(0, decimalCount);
    return sign + (cut ? `${i}.${cut}` : i);
  }

  // round (نیم‌بالا) با string:
  const frac = f.padEnd(decimalCount + 1, '0');
  const head = frac.slice(0, decimalCount);
  const next = frac[decimalCount]; // رقم بعدی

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

/**
 * حذف صفرهای بی‌اثر انتهای اعشار بدون تغییر مقدار
 * "0.010000" -> "0.01"
 * "12.000"   -> "12"
 * "0.0000"   -> "0"
 * "-10.5000" -> "-10.5"
 */
export function trimTrailingZerosDecimal(input: string | null | undefined): string {
  if (input == null) return '';
  const s = String(input).trim();
  if (s === '') return '';
  if (!s.includes('.')) return s;

  const noZeros = s.replace(/(\.\d*?)0+$/, '$1');
  const noDot = noZeros.replace(/\.$/, '');
  return noDot === '-0' ? '0' : noDot;
}

/**
 * ضرب دو عدد اعشاری به صورت string-based (بدون float).
 *
 * مثل تفریق، اینجا هم `Number` دقت مالی را خراب می‌کند
 * ("0.1" * "0.2" => 0.020000000000000004)؛ پس هر دو طرف به عدد صحیح تبدیل
 * می‌شوند، ضرب روی BigInt انجام می‌شود و در پایان نقطه اعشار سر جایش برمی‌گردد.
 *
 * مقیاس نتیجه = مجموع ارقام اعشار دو ورودی، و صفرهای بی‌اثر حذف می‌شوند.
 * ورودی نامعتبر => null
 * "0.1" × "0.2" => "0.02"
 * "1500" × "82500.5" => "123750750"
 */
export function multiplyDecimalStrings(
  multiplicand: InputNumberValue,
  multiplier: InputNumberValue
): string | null {
  const left = toRawDecimalString(multiplicand);
  const right = toRawDecimalString(multiplier);
  if (left == null || right == null) return null;

  const fractionLength = (value: string) => value.split('.')[1]?.length ?? 0;
  const scale = fractionLength(left) + fractionLength(right);

  const scaled = (value: string): bigint => {
    const negative = value.startsWith('-');
    const [int, frac = ''] = (negative ? value.slice(1) : value).split('.');
    const digits = BigInt(int + frac);

    return negative ? -digits : digits;
  };

  const product = scaled(left) * scaled(right);
  const negative = product < 0n;
  const digits = (negative ? -product : product).toString().padStart(scale + 1, '0');

  const int = digits.slice(0, digits.length - scale);
  const frac = scale ? digits.slice(digits.length - scale) : '';

  return `${negative ? '-' : ''}${trimTrailingZerosDecimal(frac ? `${int}.${frac}` : int)}`;
}

/**
 * جمع دو عدد اعشاری به صورت string-based (بدون float).
 *
 * قرینه‌ی `subtractDecimalStrings` و به همان دلیل وجود دارد: `Number` روی
 * مبالغ ۱۸ رقمی دقت را خراب می‌کند ("0.1" + "0.2" => 0.30000000000000004)، پس
 * هر دو طرف به یک مقیاس مشترک برده می‌شوند و جمع روی BigInt انجام می‌شود.
 *
 * نبودِ یکی از دو طرف یعنی چیزی اضافه نمی‌شود، نه اینکه محاسبه نامعتبر است.
 * ورودی نامعتبر => null
 * "0.1" + "0.2" => "0.3"
 * "99999" + "1" => "100000"
 */
export function addDecimalStrings(
  augend: InputNumberValue,
  addend: InputNumberValue
): string | null {
  const left = augend == null || augend === '' ? '0' : toRawDecimalString(augend);
  if (left == null) return null;

  const right = addend == null || addend === '' ? '0' : toRawDecimalString(addend);
  if (right == null) return null;

  const fractionLength = (value: string) => value.split('.')[1]?.length ?? 0;
  const scale = Math.max(fractionLength(left), fractionLength(right));

  const scaled = (value: string): bigint => {
    const negative = value.startsWith('-');
    const [int, frac = ''] = (negative ? value.slice(1) : value).split('.');
    const digits = BigInt(int + frac.padEnd(scale, '0'));

    return negative ? -digits : digits;
  };

  const sum = scaled(left) + scaled(right);
  const negative = sum < 0n;
  const digits = (negative ? -sum : sum).toString().padStart(scale + 1, '0');

  const int = digits.slice(0, digits.length - scale);
  const frac = scale ? digits.slice(digits.length - scale) : '';

  return `${negative ? '-' : ''}${trimTrailingZerosDecimal(frac ? `${int}.${frac}` : int)}`;
}

/**
 * تفریق دو عدد اعشاری به صورت string-based (بدون float).
 *
 * مبالغ کریپتو تا ۱۸ رقم اعشار دارند و `Number` آن‌ها را خراب می‌کند
 * ("0.3" - "0.1" => 0.19999999999999998)؛ پس هر دو طرف به یک مقیاس مشترک
 * برده می‌شوند و تفریق روی BigInt انجام می‌شود.
 *
 * ورودی نامعتبر => null (تصمیم درباره‌ی نمایش با فراخوان است)
 * "100000.00000000" - "1" => "99999"
 * "0.3" - "0.1" => "0.2"
 */
export function subtractDecimalStrings(
  minuend: InputNumberValue,
  subtrahend: InputNumberValue
): string | null {
  const left = toRawDecimalString(minuend);
  if (left == null) return null;

  // نبودِ کسرشونده یعنی چیزی کم نمی‌شود، نه اینکه محاسبه نامعتبر است.
  const right = subtrahend == null || subtrahend === '' ? '0' : toRawDecimalString(subtrahend);
  if (right == null) return null;

  const fractionLength = (value: string) => value.split('.')[1]?.length ?? 0;
  const scale = Math.max(fractionLength(left), fractionLength(right));

  const scaled = (value: string): bigint => {
    const negative = value.startsWith('-');
    const [int, frac = ''] = (negative ? value.slice(1) : value).split('.');
    const digits = BigInt(int + frac.padEnd(scale, '0'));

    return negative ? -digits : digits;
  };

  const difference = scaled(left) - scaled(right);
  const negative = difference < 0n;
  const digits = (negative ? -difference : difference).toString().padStart(scale + 1, '0');

  const int = digits.slice(0, digits.length - scale);
  const frac = scale ? digits.slice(digits.length - scale) : '';

  return `${negative ? '-' : ''}${trimTrailingZerosDecimal(frac ? `${int}.${frac}` : int)}`;
}

/**
 * تقسیم دو عدد اعشاری به صورت string-based (بدون float).
 *
 * هم‌خانواده‌ی ضرب، جمع و تفریق بالا و به همان دلیل: هر دو طرف به عدد صحیح
 * برده می‌شوند و تقسیم روی BigInt انجام می‌شود. خارج‌قسمت تا `scale` رقم اعشار
 * به سمت صفر truncate می‌شود و صفرهای بی‌اثر حذف می‌شوند.
 *
 * ورودی نامعتبر یا مقسوم‌علیه صفر => null
 * "10" ÷ "4" (scale 2) => "2.5"
 * "1" ÷ "3" (scale 4) => "0.3333"
 * "-7" ÷ "2" => "-3"
 */
export function divideDecimalStrings(
  dividend: InputNumberValue,
  divisor: InputNumberValue,
  scale = 0
): string | null {
  const left = toRawDecimalString(dividend);
  const right = toRawDecimalString(divisor);
  if (left == null || right == null) return null;

  const fractionLength = (value: string) => value.split('.')[1]?.length ?? 0;

  const scaled = (value: string): bigint => {
    const negative = value.startsWith('-');
    const [int, frac = ''] = (negative ? value.slice(1) : value).split('.');
    const digits = BigInt(int + frac);

    return negative ? -digits : digits;
  };

  // (L / 10^fl) ÷ (R / 10^fr)، با خارج‌قسمتی که × 10^scale نگه داشته می‌شود.
  const numerator = scaled(left) * 10n ** BigInt(fractionLength(right) + scale);
  const denominator = scaled(right) * 10n ** BigInt(fractionLength(left));
  if (denominator === 0n) return null;

  const quotient = numerator / denominator;
  const negative = quotient < 0n;
  const digits = (negative ? -quotient : quotient).toString().padStart(scale + 1, '0');

  const int = digits.slice(0, digits.length - scale);
  const frac = scale ? digits.slice(digits.length - scale) : '';

  return `${negative ? '-' : ''}${trimTrailingZerosDecimal(frac ? `${int}.${frac}` : int)}`;
}
