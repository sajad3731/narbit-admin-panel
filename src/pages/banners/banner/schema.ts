import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { ColorType, DeviceType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getGroupSchema = (t: TranslateFn) =>
  z.object({
    title: z.string().min(3, t('min-3-chars')),
    link: getSchemaUtils(t).url(),
    order: z.string().min(1, t('field-required')).or(z.number()),
  });

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    title: z.string().min(3, t('min-3-chars')).or(z.literal('')).optional().nullable(),
    alt: z.string().min(3, t('min-3-chars')).optional().nullable(),
    link: schemaUtils.url().or(z.literal('')).optional().nullable(),
    file: schemaUtils.file().optional().nullable(),
    order: z.string().min(0).or(z.number()),
    device: schemaUtils.enum(DeviceType),
    color: schemaUtils.enum(ColorType),
    isActive: schemaUtils.boolean().default(true).optional().nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  title: '',
  alt: '',
  link: '',
  file: undefined,
  order: '',
  device: '' as any,
  color: '' as any,
  isActive: true,
};
