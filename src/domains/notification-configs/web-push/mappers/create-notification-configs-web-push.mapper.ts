import type {
  ActivationStatusTypeInput,
  CreateWebPushConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsWebPushInput {
  message: string;
  status: ActivationStatusTypeInput;
}

export const mapCreateNotificationConfigsWebPushInput = (
  input: MappedCreateNotificationConfigsWebPushInput
): CreateWebPushConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: input.status,
});
