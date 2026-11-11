import type {
  KYCAssessStatusType,
  KYCConsentDocumentRejectionReasonType,
} from '@/api/generated/api';

export interface MappedAssessCommitmentInput {
  id: string;
  assessType: KYCAssessStatusType;
  description?: string | null;
  reason?: KYCConsentDocumentRejectionReasonType | null;
}

export const mapAssessCommitmentInput = (input: MappedAssessCommitmentInput) => ({
  userUuid: input.id,
  data: {
    assess_type: input.assessType,
    description: input.description,
    rejection_reason_type: input.reason,
  },
});
