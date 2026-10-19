import dayjs from 'dayjs';
import { OTCOrderType, OTCTradeStatusType, StrategyType, TradeSideType } from '@/api/generated/api';
import { getSchemaUtils, optionalField } from '@/components/hook-form';
import type { TranslateFn } from '@/types/schema.types';

import * as z from 'zod';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      side: optionalField(schemaUtils.enum(TradeSideType)),
      strategy: optionalField(schemaUtils.enum(StrategyType)),
      status: optionalField(schemaUtils.enum(OTCTradeStatusType)),
      orderType: optionalField(schemaUtils.enum(OTCOrderType)),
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
  orderType: '' as any,
  isParent: true,
  id: '',
  baseCurrency: '',
  quoteCurrency: '',
};
