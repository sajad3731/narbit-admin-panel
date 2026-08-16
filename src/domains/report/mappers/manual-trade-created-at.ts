import type { DateInput } from '@/utils/date';

import dayjs from 'dayjs';

/**
 * `created_at` is not on the generated create/update DTOs yet — the backend is
 * adding it, and the dialog already asks for it («تاریخ ثبت»), since the moment
 * a manual trade happened is rarely the moment an admin records it.
 *
 * Keeping the widening in one place means that once the field lands in the spec,
 * this module and its two usages are all there is to delete.
 */
export type WithCreatedAt<T> = T & { created_at?: string | null };

/** The picker holds a dayjs; the API takes an ISO string. */
export const toApiDateTime = (value: DateInput): string | null => {
  if (!value) return null;

  const date = dayjs(value);
  return date.isValid() ? date.toISOString() : null;
};
