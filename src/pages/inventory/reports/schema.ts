import type { TranslateFn } from '@/types/schema.types';

import dayjs from 'dayjs';
import { z } from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

// ----------------------------------------------------------------------
// The from/to range above each report tab. Both tabs ask the same question,
// so they share the schema and differ only in how far back they open.

export const getReportRangeSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({ ...schemaUtils.dateRange('from', 'to') })
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type ReportRangeFormValues = z.infer<ReturnType<typeof getReportRangeSchema>>;

/**
 * Built on call rather than at import time — a tab opened hours into a session
 * should still default to "now", not to whenever the bundle was evaluated.
 */
export const reportRangeDefaults = (daysBack: number): ReportRangeFormValues => ({
  from: dayjs().subtract(daysBack, 'day'),
  to: dayjs(),
});

export const DIGEST_RANGE_DAYS = 7;
export const PNL_RANGE_DAYS = 30;
