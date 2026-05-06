import type {
  ActivationStatusTypeInput,
  UpdateEmailConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsEmailInput {
  message: string;
  status: ActivationStatusTypeInput;
}

export const mapCreateNotificationConfigsEmailInput = (
  input: MappedUpdateNotificationConfigsEmailInput
): UpdateEmailConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: input.status,
});
