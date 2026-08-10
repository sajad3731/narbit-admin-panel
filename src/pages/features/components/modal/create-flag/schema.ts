import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

import { FeatureBadgeVariantType, FeatureDisplayType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const formSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);
  return z.object({
    display_type: optionalField(schemaUtils.enum(FeatureDisplayType)).optional(),
    badge_label: optionalField(schemaUtils.string()).optional(),
    badge_variant: optionalField(schemaUtils.enum(FeatureBadgeVariantType)).optional(),
    file: z.instanceof(File, { error: t('files-required') }),
  });
};

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: FormSchema = {
  display_type: '' as any,
  badge_label: '',
  badge_variant: '' as any,
  file: undefined as any,
};
