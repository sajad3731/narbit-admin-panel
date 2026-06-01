import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: schemaUtils.string().optional(),
      baseCurrency: z
        .object({
          // code: z.string(), persian_name: z.string()
          can_be_quote_currency: schemaUtils.boolean(),
          code: z.string(),
          english_name: z.string().optional().nullable(),
          logo_url: z.string().optional().nullable(),
          persian_name: z.string().optional().nullable(),
          precision: z.string().optional().nullable(),
        })
        .optional()
        .nullable()
        .default(null),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues = {
  search: '',
  baseCurrency: null as any,
  from: null,
  to: null,
};
