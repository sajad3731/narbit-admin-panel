import dayjs from 'dayjs';
import { OTCTradeStatusType, StrategyType, TradeSideType } from 'src/api/generated/api';
import { getSchemaUtils, optionalField } from 'src/components/hook-form';
import type { TranslateFn } from 'src/types/schema.types';

import * as z from 'zod';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      side: optionalField(schemaUtils.enum(TradeSideType)),
      strategy: optionalField(schemaUtils.enum(StrategyType)),
      status: optionalField(schemaUtils.enum(OTCTradeStatusType)),
      isParent: optionalField(schemaUtils.boolean()).optional(),
      id: z.string().nullable().optional(),
      baseCurrency: z.string().nullable().optional(),
      quoteCurrency: z.string().nullable().optional(),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  // Native Date (not dayjs) — matches what the Jalali date-fns picker emits and
  // serializes to a valid ISO datetime. A dayjs default serializes via
  // `.toString()` (RFC 1123) and the backend rejects it.
  from: dayjs().subtract(7, 'day').toDate() as any,
  to: dayjs().toDate() as any,
  side: '' as any,
  strategy: '' as any,
  status: '' as any,
  isParent: true,
  id: '',
  baseCurrency: '',
  quoteCurrency: '',
};
