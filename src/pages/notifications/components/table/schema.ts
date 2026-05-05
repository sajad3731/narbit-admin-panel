import { z } from 'zod';

import { NotificationType, KYCAssessStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    type: schemaUtils.enum(NotificationType).optional(),
    category: z.string().optional(),
    status: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  type: '' as any,
  category: '',
  status: '' as any,
};
