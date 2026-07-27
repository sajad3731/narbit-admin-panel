import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

import { FeatureBadgeVariantType, FeatureDisplayType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const formSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    display_type: schemaUtils.enum(FeatureDisplayType),
    badge_label: schemaUtils.string().nullable().optional(),
    badge_variant: optionalField(schemaUtils.enum(FeatureBadgeVariantType)).optional(),
    file: z.instanceof(File, { error: t('field-required') }),
  });
};

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: FormSchema = {
  display_type: '' as any,
  badge_label: '',
  badge_variant: '' as any,
  file: undefined as any,
};
