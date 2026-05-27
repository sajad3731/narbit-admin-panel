import type { KYCAssessStatusType, KYCAssessRejectionReasonType } from 'src/api/generated/api';

export interface MappedAssessNationalCardInput {
  id: string;
  assessType: KYCAssessStatusType;
  description?: string | null;
  reason?: KYCAssessRejectionReasonType | null;
}

export const mapAssessNationalCardInput = (input: MappedAssessNationalCardInput) => ({
  userUuid: input.id,
  data: {
    assess_type: input.assessType,
    description: input.description,
    rejection_reason_type: input.reason,
  },
});
