import type { TranslateFn } from 'src/types/schema.types';

import z from 'zod';

import { FeatureBadgeVariantType, FeatureDisplayType } from 'src/api/generated/api';

import { getSchemaUtils, optionalField } from 'src/components/hook-form';

export const formSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    name: schemaUtils.string(),
    identifier: schemaUtils.string(),
    displayType: schemaUtils.enum(FeatureDisplayType),
    parentId: optionalField(z.string()).optional().nullable(),
    badge_label: optionalField(z.string()).optional().nullable(),
    badge_variant: optionalField(schemaUtils.enum(FeatureBadgeVariantType)).optional().nullable(),
  });
};

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: FormSchema = {
  name: '',
  identifier: '',
  displayType: '' as any,
  parentId: '' as any,
  badge_label: '',
  badge_variant: '' as any,
};
