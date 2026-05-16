import { z } from 'zod';

import { ColorType, DeviceType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    title: z.string().min(3, t('min-3-chars')).optional().nullable(),
    alt: z.string().min(3, t('min-3-chars')).optional().nullable(),
    link: z.string().min(3, t('min-3-chars')).optional().nullable(),
    file: schemaUtils.file().optional().nullable(),
    order: z.string().min(1).or(z.number()),
    device: schemaUtils.enum(DeviceType),
    color: schemaUtils.enum(ColorType),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  title: '',
  alt: '',
  link: '',
  file: undefined,
  order: '1',
  device: '' as any,
  color: '' as any,
};
