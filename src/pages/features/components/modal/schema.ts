import type { TranslateFn } from 'src/types/schema.types';

import z from 'zod';

import { FeatureDisplayType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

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
    badge: schemaUtils.string().optional().nullable(),
  });
};

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: FormSchema = {
  name: '',
  identifier: '',
  displayType: '' as any,
  parentId: '',
  badge: '',
};
