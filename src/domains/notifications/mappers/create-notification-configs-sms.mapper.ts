import type {
  SMSType,
  ActivationStatusTypeInput,
  CreateSMSConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsSmsInput {
  type: SMSType;
  status: ActivationStatusTypeInput;
  name?: string | null;
  message?: string | null;
}

export const mapCreateNotificationConfigsSmsInput = (
  input: MappedCreateNotificationConfigsSmsInput
): CreateSMSConfigRestInputDTOV1 => ({
  sms_type: input.type,
  status_type: input.status,
  template_name: input.name,
  message: input.message,
});
