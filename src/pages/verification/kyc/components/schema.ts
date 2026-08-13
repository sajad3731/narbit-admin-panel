import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { KYCAssessStatusType, KYCFlowType, KYCVideoStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
    nationalCardAssessType: optionalField(schemaUtils.enum(KYCAssessStatusType)).nullable(),
    commitmentDocumentStatus: optionalField(schemaUtils.enum(KYCAssessStatusType)).nullable(),
    kyc_flow_type: optionalField(schemaUtils.enum(KYCFlowType)).nullable(),
    national_card_serial_number: optionalField(schemaUtils.string()).nullable(),
    kyc_video_status_type: optionalField(schemaUtils.enum(KYCVideoStatusType)).nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  nationalCardAssessType: '' as any,
  commitmentDocumentStatus: '' as any,
  kyc_flow_type: '' as any,
  national_card_serial_number: '',
  kyc_video_status_type: '' as any,
};
