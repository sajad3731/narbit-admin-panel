import { getSchemaUtils } from 'src/components/hook-form';
import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: schemaUtils.string(),
      status: z.string().optional(),
      level: z.string().optional(),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '',
  level: '',
  from: null,
  to: null,
};
