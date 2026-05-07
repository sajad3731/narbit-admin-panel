import type {
  ActivationStatusTypeInput,
  UpdateWebPushConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsWebPushInput {
  id: string;
  message: string;
  status: ActivationStatusTypeInput;
}

export const mapUpdateNotificationConfigsWebPushInput = (
  input: MappedUpdateNotificationConfigsWebPushInput
): UpdateWebPushConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: input.status,
});
