import type { CreateEmailConfigRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsEmailInput {
  message: string;
  status: boolean;
}

export const mapCreateNotificationConfigsEmailInput = (
  input: MappedCreateNotificationConfigsEmailInput
): CreateEmailConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: input.status ? 'ACTIVE' : 'INACTIVE',
});
