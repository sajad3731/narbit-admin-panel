import type { KYCAssessStatusType } from 'src/api/generated/api';

export interface MappedAssessCommitmentInput {
  id: string;
  assessType: KYCAssessStatusType;
  description?: string | null;
}

export const mapAssessCommitmentInput = (input: MappedAssessCommitmentInput) => ({
  userUuid: input.id,
  data: {
    assess_type: input.assessType,
    description: input.description,
  },
});
