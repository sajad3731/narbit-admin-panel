import type {
  ActivationStatusTypeInput,
  CreateAppPushConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsAppPushInput {
  message: string;
  status: ActivationStatusTypeInput;
}

export const mapCreateNotificationConfigsAppPushInput = (
  input: MappedCreateNotificationConfigsAppPushInput
): CreateAppPushConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: input.status,
});
