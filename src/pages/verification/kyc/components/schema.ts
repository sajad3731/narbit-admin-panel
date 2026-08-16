import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { KYCAssessStatusType, KYCFlowType, KYCVideoStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// The filter fields are named after the API params they feed, so the form
// values drop straight into `useTableSearchParams`' filterFields.
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
    national_card_assess_type: optionalField(schemaUtils.enum(KYCAssessStatusType)).nullable(),
    consent_document_assess_type: optionalField(schemaUtils.enum(KYCAssessStatusType)).nullable(),
    kyc_flow_type: optionalField(schemaUtils.enum(KYCFlowType)).nullable(),
    national_card_serial_number: optionalField(schemaUtils.string()).nullable(),
    kyc_video_status_type: optionalField(schemaUtils.enum(KYCVideoStatusType)).nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  national_card_assess_type: '' as any,
  consent_document_assess_type: '' as any,
  kyc_flow_type: '' as any,
  national_card_serial_number: '',
  kyc_video_status_type: '' as any,
};
