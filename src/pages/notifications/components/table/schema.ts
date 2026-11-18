import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { ActivationStatusType, NotificationType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    type: optionalField(schemaUtils.enum(NotificationType)).optional(),
    status: optionalField(schemaUtils.enum(ActivationStatusType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  type: '' as any,
  status: '' as any,
};
