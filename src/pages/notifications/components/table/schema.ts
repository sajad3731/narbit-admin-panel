import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { CategoryType, NotificationType } from 'src/api/generated/api';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    type: optionalField(schemaUtils.enum(NotificationType)).optional(),
    category: optionalField(schemaUtils.enum(CategoryType)).optional(),
    shouldPersist: optionalField(schemaUtils.enum(CategoryType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  type: '' as any,
  category: '' as any,
  shouldPersist: '' as any,
};
