import { it, vi, expect, describe, afterEach } from 'vitest';

import { fRelativeTime, fTehranDateTime } from '../utils/tehran-time';

afterEach(() => {
  vi.useRealTimers();
});

describe('API instants', () => {
  it('reads an offset-less timestamp as UTC, like the ones with an offset', () => {
    // `created_at` of a run comes without an offset; `finished_at` with `Z`.
    expect(fTehranDateTime('2026-11-02T15:12:02.027568')).toBe(
      fTehranDateTime('2026-11-02T15:12:02Z')
    );
  });

  it('says how long ago in the UI language', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-02T15:20:00Z'));
    expect(fRelativeTime('2026-11-02T15:15:00Z', 'en')).toBe('5 minutes ago');
    expect(fRelativeTime('2026-11-02T13:20:00', 'en')).toBe('2 hours ago');
    expect(fRelativeTime('2026-11-02T15:15:00Z', 'fa')).toMatch(/دقیقه پیش/);
  });
});
