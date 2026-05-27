import type { KYCAssessStatusType, KYCAssessRejectionReasonType } from 'src/api/generated/api';

export interface MappedAssessCommitmentInput {
  id: string;
  assessType: KYCAssessStatusType;
  description?: string | null;
  reason?: KYCAssessRejectionReasonType | null;
}

export const mapAssessCommitmentInput = (input: MappedAssessCommitmentInput) => ({
  userUuid: input.id,
  data: {
    assess_type: input.assessType,
    description: input.description,
    rejection_reason_type: input.reason,
  },
});
