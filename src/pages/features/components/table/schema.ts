import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { FeatureDisplayType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().optional(),
    displayTypes: z.array(schemaUtils.enum(FeatureDisplayType).optional()).optional(),
    badges: z.array(schemaUtils.string().optional()).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  displayTypes: [],
  badges: [],
};
