import type { KYCAssessStatusType, KYCNationalCardRejectionReasonType } from '@/api/generated/api';

export interface MappedAssessNationalCardInput {
  id: string;
  assessType: KYCAssessStatusType;
  description?: string | null;
  reason?: KYCNationalCardRejectionReasonType | null;
}

export const mapAssessNationalCardInput = (input: MappedAssessNationalCardInput) => ({
  userUuid: input.id,
  data: {
    assess_type: input.assessType,
    description: input.description,
    rejection_reason_type: input.reason,
  },
});
