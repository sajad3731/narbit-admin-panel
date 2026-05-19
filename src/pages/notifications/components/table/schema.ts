import { z } from 'zod';

import { CategoryType, NotificationType } from 'src/api/generated/api';

import { schemaUtils, optionalField } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    type: optionalField(schemaUtils.enum(NotificationType)).optional(),
    category: optionalField(schemaUtils.enum(CategoryType)).optional(),
    shouldPersist: schemaUtils.boolean().optional().nullable(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  type: '' as any,
  category: '' as any,
  shouldPersist: null,
};
