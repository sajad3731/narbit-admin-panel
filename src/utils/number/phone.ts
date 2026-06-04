import { normalizeDigits } from './digits';

// Iranian mobile number helpers.

const IRAN_PHONE_LENGTH = 10;
const IRAN_PHONE_WITH_ZERO_LENGTH = 11;

function normalizeIranMobileToNationalDigits(phone: string): string {
  // خروجی: دقیقاً ۱۰ رقم، بدون 0 و بدون 98 و بدون +98
  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('+98')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('98')) cleaned = cleaned.slice(2);
  else if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);

  if (cleaned.length !== IRAN_PHONE_LENGTH) {
    throw new Error(
      `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_LENGTH} digits after country code, got ${cleaned.length}.`
    );
  }
  if (!cleaned.startsWith('9')) {
    throw new Error(`Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 9.`);
  }

  return cleaned;
}

export const addPhoneCountryPrefix = (phone: string | null | undefined): string | null => {
  if (!phone) return null;

  // Used for search filters, where the input can be a partial phone number while
  // the user is still typing. Strip the local prefix and prepend +98 to whatever
  // digits remain, without enforcing the full 10-digit rule (which would throw).
  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('+98')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('98')) cleaned = cleaned.slice(2);
  else if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);

  if (!cleaned) return null;

  return `+98${cleaned}`;
};

export const removePhoneCountryPrefix = (phone: string | null | undefined): string => {
  if (!phone) return '-';

  const cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  // اگر از قبل فرمت 0xxxxxxxxxx بود، validate و همان را برگردان
  if (cleaned.startsWith('0')) {
    if (cleaned.length !== IRAN_PHONE_WITH_ZERO_LENGTH) {
      throw new Error(
        `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_WITH_ZERO_LENGTH} digits with leading 0, got ${cleaned.length}.`
      );
    }
    if (!cleaned.startsWith('09')) {
      throw new Error(
        `Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 09.`
      );
    }
    return cleaned;
  }

  // در غیر این صورت هرچی بود به ۱۰ رقم تبدیل کن و بعد 0 اضافه کن
  const national = normalizeIranMobileToNationalDigits(phone);
  return `0${national}`;
};
