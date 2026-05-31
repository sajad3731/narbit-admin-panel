import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { ColorType, DeviceType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

// ---- element form (unchanged) ----
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);
  return z.object({
    title: z.string({ error: t('required') }).min(3, t('min-3-chars')),
    alt: z.string().min(3, t('min-3-chars')).optional().nullable(),
    link: schemaUtils.url().optional().nullable(),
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

// ---- group meta form (new, strict — required fields) ----
export const getGroupSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);
  return z.object({
    title: z.string().min(3, t('min-3-chars')),
    link: schemaUtils.url(),
    order: z
      .union([z.string(), z.number()])
      .refine((v) => v !== '' && v != null, { message: t('required') }),
  });
};
export type GroupFormValues = z.infer<ReturnType<typeof getGroupSchema>>;

export const groupDefaultValues: GroupFormValues = {
  title: '',
  link: '',
  order: '',
};
