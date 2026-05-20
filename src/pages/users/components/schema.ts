import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    latest: z.string().optional(),
    status: z.string().optional(),
    level: z.string().optional(),
    createdAtFrom: z.string().optional(),
    createdAtTo: z.string().optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues = {
  search: '',
  latest: '',
  status: '',
  level: '',
  createdAtFrom: '',
  createdAtTo: '',
};
