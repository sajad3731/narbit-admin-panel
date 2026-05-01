import type { KYCLevelType } from 'src/api/generated/api';

export interface MappedUserSearchInput {
  id: string;
  level: KYCLevelType;
  desc: string;
  file?: File | null;
}

export const mapUserKycInput = (input: MappedUserSearchInput) => ({
  userUuid: input.id,
  kyc_level_type: input.level,
  description: input.desc,
  file: input.file,
});
