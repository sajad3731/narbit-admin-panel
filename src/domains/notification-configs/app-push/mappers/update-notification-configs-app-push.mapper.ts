import type {
  ActivationStatusTypeInput,
  UpdateAppPushConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsAppPushInput {
  id: string;
  message: string;
  status: ActivationStatusTypeInput;
}

export const mapUpdateNotificationConfigsAppPushInput = (
  input: MappedUpdateNotificationConfigsAppPushInput
): UpdateAppPushConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: input.status,
});
