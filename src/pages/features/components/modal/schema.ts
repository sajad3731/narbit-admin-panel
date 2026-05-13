import type { TranslateFn } from 'src/types/schema.types';

import z from 'zod';

import { FeatureBadgeType, FeatureDisplayType } from 'src/api/generated/api';

import { schemaUtils, optionalField } from 'src/components/hook-form';

export const formSchema = (t: TranslateFn) =>
  z.object({
    name: z.string().min(3),
    identifier: z.string().min(3),
    displayType: schemaUtils.enum(FeatureDisplayType),
    parentId: z.string().nullable().optional(),
    badge: optionalField(schemaUtils.enum(FeatureBadgeType)).optional(),
  });

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: FormSchema = {
  name: '',
  identifier: '',
  displayType: '' as any,
  parentId: '',
  badge: undefined,
};
