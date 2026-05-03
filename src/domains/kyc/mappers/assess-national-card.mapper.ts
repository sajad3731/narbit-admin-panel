import type { KYCAssessStatusType } from 'src/api/generated/api';

export interface MappedAssessNationalCardInput {
  id: string;
  assessType: KYCAssessStatusType;
  description?: string | null;
}

export const mapAssessNationalCardInput = (input: MappedAssessNationalCardInput) => ({
  userUuid: input.id,
  data: {
    assess_type: input.assessType,
    description: input.description,
  },
});
