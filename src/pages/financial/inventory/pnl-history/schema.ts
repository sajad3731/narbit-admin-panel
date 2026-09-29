import type { DateInput } from '@/utils/date';

import * as z from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// Imported as a value, not a type: the const object drives `schemaUtils.enum`.
import { TradeSideType } from '@/api/generated/api';
import { type TranslateFn } from '@/types/schema.types';

// ----------------------------------------------------------------------
// Filters — the list toolbar. Every key is the query param's own; the api takes
// a list of sides, the toolbar offers one or none.

export const getPnlHistoryFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    side_types: optionalField(schemaUtils.enum(TradeSideType)),
    period_from: z.custom<DateInput>().optional(),
    period_to: z.custom<DateInput>().optional(),
  });
};

export type PnlHistoryFiltersValues = z.infer<ReturnType<typeof getPnlHistoryFiltersSchema>>;

export const pnlHistoryFiltersDefaults: PnlHistoryFiltersValues = {
  side_types: '' as any,
  period_from: null,
  period_to: null,
};
