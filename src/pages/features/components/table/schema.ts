import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { FeatureBadgeVariantType, FeatureDisplayType } from 'src/api/generated/api';

import { getSchemaUtils, optionalField } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().optional(),
    displayTypes: z.array(optionalField(schemaUtils.enum(FeatureDisplayType))).optional(),
    badge_variants: z.array(optionalField(schemaUtils.enum(FeatureBadgeVariantType))).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  displayTypes: [],
  badge_variants: [],
};
