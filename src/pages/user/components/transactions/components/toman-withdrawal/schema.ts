import { z } from 'zod';

import { OTCTradeStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  bank: z.string().optional().nullable(),
  status: schemaUtils.enum(OTCTradeStatusType),
  date: schemaUtils.date(),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  bank: '',
  status: '' as any,
  date: '',
};
