import type {
  UserActivationStatusType,
  BodyUpdateUserStatusApiV1AdminUsersUserUuidStatusPatch,
} from 'src/api/generated/api';

export interface MappedUserStatusInput {
  id: string;
  status: UserActivationStatusType;
  desc: string;
  file?: File | null;
}

export const mapUserStatusInput: (
  inputs: MappedUserStatusInput
) => BodyUpdateUserStatusApiV1AdminUsersUserUuidStatusPatch & { userUuid: string } = (
  input: MappedUserStatusInput
) => ({
  userUuid: input.id,
  status_type: input.status,
  description: input.desc,
  file: input.file,
});
