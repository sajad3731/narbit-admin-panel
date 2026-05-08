import type { CreateSMSConfigRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedCreateNotificationConfigsSmsInput {
  status: boolean;
  message?: string | null;
  // type: SMSType;
  // templateName?: string | null;
}

export const mapCreateNotificationConfigsSmsInput = (
  input: MappedCreateNotificationConfigsSmsInput
): CreateSMSConfigRestInputDTOV1 => ({
  sms_type: 'PLAIN_TEXT',
  status_type: input.status ? 'ACTIVE' : 'INACTIVE',
  message: input.message,
  // template_name: input.templateName,
});
