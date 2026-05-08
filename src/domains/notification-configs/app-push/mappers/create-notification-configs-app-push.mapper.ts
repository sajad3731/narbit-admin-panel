import type { CreateAppPushConfigRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsAppPushInput {
  message: string;
  status: boolean;
}

export const mapCreateNotificationConfigsAppPushInput = (
  input: MappedCreateNotificationConfigsAppPushInput
): CreateAppPushConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: input.status ? 'ACTIVE' : 'INACTIVE',
});
