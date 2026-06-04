import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCLevelType, OTCTradeStatusType } from 'src/api/generated/api';

import { getSchemaUtils, optionalField } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      cryptocurrency: optionalField(schemaUtils.enum(KYCLevelType)),
      network: optionalField(schemaUtils.enum(KYCLevelType)),
      status: optionalField(schemaUtils.enum(OTCTradeStatusType)),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  cryptocurrency: '' as any,
  network: '' as any,
  status: '' as any,
  from: null,
  to: null,
};
