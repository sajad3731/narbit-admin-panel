import { z } from 'zod';

import { FeatureBadgeType, FeatureDisplayType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().optional(),
    displayTypes: z.array(schemaUtils.enum(FeatureDisplayType).optional()).optional(),
    badges: z.array(schemaUtils.enum(FeatureBadgeType).optional()).optional(),
    // kind: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  displayTypes: [],
  badges: [],
  // kind: '' as any,
};
