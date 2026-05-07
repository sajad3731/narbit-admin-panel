import type {
  SMSType,
  ActivationStatusTypeInput,
  UpdateSMSConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsSmsInput {
  id: string;
  message: string;
  status: ActivationStatusTypeInput;
  type: SMSType;
  templateName?: string | null;
}

export const mapUpdateNotificationConfigsSmsInput = (
  input: MappedUpdateNotificationConfigsSmsInput
): UpdateSMSConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: input.status,
  sms_type: input.type,
  template_name: input.templateName,
});
