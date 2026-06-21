import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: schemaUtils.string(),
    bank: z.string(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  bank: '',
};
