import type { UserActivationStatusType, BodyUserUpdateUserStatus } from '@/api/generated/api';

export interface MappedUserStatusInput {
  id: string;
  status: UserActivationStatusType;
  desc: string;
  file?: File | null;
}

export const mapUserStatusInput: (
  input: MappedUserStatusInput
) => BodyUserUpdateUserStatus & { userUuid: string } = (input) => ({
  userUuid: input.id,
  status_type: input.status,
  description: input.desc,
  file: input.file,
});
