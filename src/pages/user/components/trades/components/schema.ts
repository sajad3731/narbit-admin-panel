import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { CurrencyType } from 'src/api/generated/api';
import { getSchemaUtils, optionalField } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: schemaUtils.string().optional(),
      baseCurrency: optionalField(schemaUtils.enum(CurrencyType)),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues = {
  search: '',
  baseCurrency: null,
  from: null,
  to: null,
};
