import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import {
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  NotificationType,
} from 'src/api/generated/api';

import { getSchemaUtils, optionalField } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    type: optionalField(schemaUtils.enum(NotificationType)).optional(),
    status: optionalField(
      schemaUtils.enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
    ).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  type: '' as any,
  status: '' as any,
};
