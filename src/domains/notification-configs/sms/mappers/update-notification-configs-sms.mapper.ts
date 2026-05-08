import type { UpdateSMSConfigRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsSmsInput {
  id: string;
  status: boolean;
  message: string;
  // type: SMSType;
  // templateName?: string | null;
}

export const mapUpdateNotificationConfigsSmsInput = (
  input: MappedUpdateNotificationConfigsSmsInput
): UpdateSMSConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: input.status ? 'ACTIVE' : 'INACTIVE',
  sms_type: 'PLAIN_TEXT',
  // template_name: input.templateName,
});
