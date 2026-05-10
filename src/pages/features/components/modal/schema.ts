import type { TranslateFn } from 'src/types/schema.types';
import type { MappedCreateFeatureInput } from 'src/domains/features/mappers/create-feature.mapper';

import z from 'zod';

import { FeatureDisplayType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const formSchema = (t: TranslateFn) =>
  z.object({
    name: z.string().min(3),
    identifier: z.string().min(3),
    displayType: schemaUtils.enum(FeatureDisplayType),
    parentId: z.string().nullable().optional(),
  });

export type FormSchema = z.infer<ReturnType<typeof formSchema>>;

export const defaultValues: MappedCreateFeatureInput = {
  name: '',
  identifier: '',
  displayType: '' as any,
  parentId: '',
};
