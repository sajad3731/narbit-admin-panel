import type { KycRejectionReason } from '@/domains/verification/kyc/hooks/useKycAssessment';
import type { KycAssessTarget } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import {
  KYCConsentDocumentRejectionReasonType,
  KYCNationalCardRejectionReasonType,
} from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

/** Each document is rejected with its own reason set. */
const REJECTION_REASON_ENUM = {
  nationalCard: KYCNationalCardRejectionReasonType,
  commitment: KYCConsentDocumentRejectionReasonType,
} as const;

export const getFormSchema = (t: TranslateFn, target: KycAssessTarget | null | undefined) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    reason: schemaUtils
      .enum<Record<string, KycRejectionReason>>(REJECTION_REASON_ENUM[target ?? 'nationalCard'])
      .optional()
      .nullable(),
    description: z.string().optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  reason: '' as any,
  description: '',
};
