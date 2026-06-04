import type { TranslateFn } from 'src/types/schema.types';

import z from 'zod';

import { FeatureBadgeType, FeatureDisplayType } from 'src/api/generated/api';

import { getSchemaUtils, optionalField } from 'src/components/hook-form';

export const formSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    name: z.string().min(3, t('min-3-chars')),
    identifier: z.string().min(3, t('min-3-chars')),
    displayType: schemaUtils.enum(FeatureDisplayType),
    parentId: z
      .array(z.string().nullable().optional())
      .optional()
      .nullable()
      .or(z.string().optional().nullable()),
    badge: optionalField(schemaUtils.enum(FeatureBadgeType)).optional(),
  });
};

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: FormSchema = {
  name: '',
  identifier: '',
  displayType: '' as any,
  parentId: '',
  badge: '' as any,
};
