import { z } from 'zod';

import { OTCMarketStatusType } from 'src/api/generated/api';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: schemaUtils.string().optional().nullable(),
    status: optionalField(schemaUtils.enum(OTCMarketStatusType)).optional().nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
};
