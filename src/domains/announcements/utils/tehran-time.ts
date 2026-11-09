import dayjs from 'dayjs';

import { toJalali } from '@/utils/date';

// ----------------------------------------------------------------------
// Announcement schedules are Asia/Tehran wall-clock (spec §4.1). Iran has kept
// a fixed +03:30 offset since it dropped DST in 2022, so no tz database is
// needed. The pickers hand back the wall clock the admin typed, in whatever
// zone the browser happens to run; these helpers read that wall clock and pin
// it to Tehran, so a laptop set to another zone still schedules Tehran time.
//
// Native `Date` getters are used on purpose: with the `fa` locale active a
// dayjs `format()` is not guaranteed to emit Latin digits.

export const TEHRAN_OFFSET = '+03:30';
const TEHRAN_OFFSET_MS = 210 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, '0');

const toDate = (value: unknown): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  const date = dayjs(value as never);
  return date.isValid() ? date.toDate() : null;
};

/** Picker value → `2026-11-01T03:00:00+03:30`. */
export function toTehranIso(value: unknown): string | null {
  const d = toDate(value);
  if (!d) return null;

  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:00${TEHRAN_OFFSET}`
  );
}

/**
 * Milliseconds of an API instant. Some backend timestamps (`created_at` of the
 * base entities) come without an offset; they are UTC, and `Date.parse` would
 * read them as browser-local time.
 */
export function parseApiInstant(iso: string): number {
  const hasOffset = /(Z|[+-]\d{2}:?\d{2})$/i.test(iso);
  return Date.parse(iso.includes('T') && !hasOffset ? `${iso}Z` : iso);
}

/**
 * ISO instant from the API → a `Date` whose local wall clock reads the Tehran
 * wall clock, ready to put back into a picker (or into `fTehranDateTime`).
 */
export function fromTehranIso(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const ms = parseApiInstant(iso);
  if (Number.isNaN(ms)) return null;

  const t = new Date(ms + TEHRAN_OFFSET_MS);
  return new Date(
    t.getUTCFullYear(),
    t.getUTCMonth(),
    t.getUTCDate(),
    t.getUTCHours(),
    t.getUTCMinutes(),
    t.getUTCSeconds()
  );
}

/** Time picker value → `HH:MM:SS`. */
export function toApiTime(value: unknown): string | null {
  const d = toDate(value);
  if (!d) return null;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

/** `HH:MM[:SS]` → a `Date` (today) carrying that wall-clock time. */
export function fromApiTime(time: string | null | undefined): Date | null {
  if (!time) return null;
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time);
  if (!match) return null;

  const d = new Date();
  d.setHours(Number(match[1]), Number(match[2]), Number(match[3] ?? 0), 0);
  return d;
}

/** Minutes since midnight of a time picker value, for comparisons. */
export function minutesOfDay(value: unknown): number | null {
  const d = toDate(value);
  return d ? d.getHours() * 60 + d.getMinutes() : null;
}

/**
 * Any API instant → a Jalali date and 24h time on the Tehran wall clock
 * (`1405/08/11 - 14:30`), whichever zone or UI language the admin runs in.
 */
export function fTehranDateTime(iso: string | null | undefined): string | null {
  const wall = fromTehranIso(iso);
  return wall ? toJalali(wall, 'YYYY/MM/DD - HH:mm') : null;
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "۵ دقیقه پیش" / "5 minutes ago" in the UI language, from an API instant. */
export function fRelativeTime(iso: string | null | undefined, locale: string): string | null {
  if (!iso) return null;
  const seconds = Math.round((parseApiInstant(iso) - Date.now()) / 1000);
  if (Number.isNaN(seconds)) return null;
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  }
  return format.format(0, 'minute');
}
