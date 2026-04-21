export interface MappedUserLevelInput {
  userId: string;
  levelType: string;
  desc: string;
  file?: Blob | null;
}

export const mapUserLevelInput = (input: MappedUserLevelInput) => ({
  userUuid: input.userId,
  kyc_level_type: input.levelType,
  description: input.desc,
  file: input.file,
});
