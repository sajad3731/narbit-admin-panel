import type {
  ActivationStatusTypeInput,
  UpdateEmailConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsEmailInput {
  id: string;
  message: string;
  status: ActivationStatusTypeInput;
}

export const mapUpdateNotificationConfigsEmailInput = (
  input: MappedUpdateNotificationConfigsEmailInput
): UpdateEmailConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: input.status,
});
