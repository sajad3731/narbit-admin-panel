import type { KYCLevelType } from 'src/api/generated/api';

export interface MappedUserLevelInput {
  id: string;
  level: KYCLevelType;
  desc: string;
  file?: File | null;
}

export const mapUserLevelInput = (input: MappedUserLevelInput) => ({
  userUuid: input.id,
  kyc_level_type: input.level,
  description: input.desc,
  file: input.file,
});
