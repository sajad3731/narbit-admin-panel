import type { Dayjs, OpUnitType } from 'dayjs';

import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';
import jalaliday from 'jalaliday';

// ----------------------------------------------------------------------

dayjs.extend(duration);
dayjs.extend(relativeTime);
dayjs.extend(jalaliday);

// ----------------------------------------------------------------------

export type DateInput = Dayjs | Date | string | number | null | undefined;

export const FORMAT_PATTERNS = {
  dateTime: 'YYYY MMM DD h:mm a',
  date: 'YYYY MMM DD',
  time: 'h:mm a',
  split: {
    dateTime: 'YYYY/MM/DD h:mm a',
    date: 'YYYY/MM/DD',
  },
  paramCase: {
    dateTime: 'YYYY-MM-DD h:mm a',
    date: 'YYYY-MM-DD',
  },
};

const INVALID_DATE = 'Invalid';

// ----------------------------------------------------------------------
// Locale helpers

function isJalali(): boolean {
  return dayjs.locale() === 'fa';
}

function normalizeDate(input: DateInput): Dayjs | null {
  if (!input) return null;

  const date = dayjs(input);
  if (!date.isValid()) return null;

  return isJalali() ? date.calendar('jalali').locale('fa') : date;
}

function formatDate(input: DateInput, template: string): string {
  const date = normalizeDate(input);
  if (!date) return '';

  return date.format(template);
}

// ----------------------------------------------------------------------
// Public API

export function today(template = FORMAT_PATTERNS.date): string {
  return formatDate(dayjs().startOf('day'), template);
}

export function fDateTime(input: DateInput, template = FORMAT_PATTERNS.dateTime): string {
  return formatDate(input, template);
}

export function fDate(input: DateInput, template = FORMAT_PATTERNS.split.date): string {
  return formatDate(input, template);
}

export function fTime(input: DateInput, template = FORMAT_PATTERNS.time): string {
  return formatDate(input, template);
}

export function fTimestamp(input: DateInput): number | string {
  const date = normalizeDate(input);
  return date ? date.valueOf() : INVALID_DATE;
}

export function fToNow(input: DateInput): string {
  const date = normalizeDate(input);
  return date ? date.toNow(true) : '';
}

// ----------------------------------------------------------------------
// API params

/**
 * تبدیل مقدار دیت‌پیکر به رشته ISO برای پارامترهای API.
 *
 * The pickers do not all hand back the same thing: with `AdapterDayjs` (en) a
 * field holds a dayjs, with `AdapterDateFnsJalali` (fa) a native Date — and a
 * dayjs put straight into a query string serializes as an RFC‑1123 date the
 * backend rejects. Everything goes through here instead.
 *
 * `bound` snaps the value to the edge of its own day. A date picker only offers
 * day granularity and lands on midnight, so an unsnapped upper bound would drop
 * every row recorded later on the selected day.
 */
export function toApiDateTime(input: DateInput, bound?: 'start' | 'end'): string | null {
  if (!input) return null;

  const date = dayjs(input);
  if (!date.isValid()) return null;

  if (bound === 'start') return date.startOf('day').toISOString();
  if (bound === 'end') return date.endOf('day').toISOString();

  return date.toISOString();
}

// ----------------------------------------------------------------------
// Comparisons (calendar‑agnostic, always Gregorian internally)

export function fIsBetween(input: DateInput, start: DateInput, end: DateInput): boolean {
  if (!input || !start || !end) return false;

  const i = dayjs(input);
  const s = dayjs(start);
  const e = dayjs(end);

  if (!i.isValid() || !s.isValid() || !e.isValid()) return false;

  return (
    i.valueOf() >= Math.min(s.valueOf(), e.valueOf()) &&
    i.valueOf() <= Math.max(s.valueOf(), e.valueOf())
  );
}

export function fIsAfter(start: DateInput, end: DateInput): boolean {
  if (!start || !end) return false;
  return dayjs(start).isAfter(dayjs(end));
}

export function fIsSame(start: DateInput, end: DateInput, unit: OpUnitType = 'year'): boolean {
  if (!start || !end) return false;
  return dayjs(start).isSame(dayjs(end), unit);
}

// ----------------------------------------------------------------------
// Date range label

export function fDateRangeShortLabel(start: DateInput, end: DateInput, initial?: boolean): string {
  if (!start || !end) return '';

  const s = dayjs(start);
  const e = dayjs(end);

  if (!s.isValid() || !e.isValid() || s.isAfter(e)) {
    return INVALID_DATE;
  }

  if (initial) {
    return `${fDate(s)} - ${fDate(e)}`;
  }

  if (s.isSame(e, 'day')) return fDate(e);
  if (s.isSame(e, 'month')) return `${fDate(s, 'DD')} - ${fDate(e)}`;
  if (s.isSame(e, 'year')) return `${fDate(s, 'DD MMM')} - ${fDate(e)}`;

  return `${fDate(s)} - ${fDate(e)}`;
}

// ----------------------------------------------------------------------
// Duration helpers

export type DurationProps = {
  years?: number;
  months?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  milliseconds?: number;
};

export function fAdd(durationProps: DurationProps): string {
  return dayjs().add(dayjs.duration(durationProps)).format();
}

export function fSub(durationProps: DurationProps): string {
  return dayjs().subtract(dayjs.duration(durationProps)).format();
}

/**
 * تبدیل تاریخ به شمسی با فرمت دلخواه
 * @param input - تاریخ ورودی (ISO string, Date object, timestamp, etc.)
 * @param format - فرمت خروجی (پیش‌فرض: در صورت وجود ساعت 'YYYY/MM/DD HH:mm'، در غیر این صورت 'YYYY/MM/DD')
 * @returns تاریخ شمسی فرمت‌شده یا null در صورت نامعتبر بودن
 */
export const toJalali = (
  input: string | Date | number | dayjs.Dayjs | null | undefined,
  format?: string
): string | null => {
  if (!input) return '-';
  const date = dayjs(input);

  if (!date.isValid()) {
    return null;
  }

  const hasTime = date.hour() !== 0 || date.minute() !== 0 || date.second() !== 0;
  const template = format ?? (hasTime ? 'HH:mm YYYY/MM/DD' : 'YYYY/MM/DD');

  return date.calendar('jalali').locale('fa').format(template);
};

export const toDate = (value: string | Date | null | undefined): Date | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
