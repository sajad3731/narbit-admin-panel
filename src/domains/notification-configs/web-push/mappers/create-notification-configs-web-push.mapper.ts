import type { CreateWebPushConfigRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsWebPushInput {
  message: string;
  status: boolean;
}

export const mapCreateNotificationConfigsWebPushInput = (
  input: MappedCreateNotificationConfigsWebPushInput
): CreateWebPushConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: input.status ? 'ACTIVE' : 'INACTIVE',
});
