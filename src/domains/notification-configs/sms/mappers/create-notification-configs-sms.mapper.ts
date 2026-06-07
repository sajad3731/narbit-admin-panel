import type { SMSType, CreateSMSConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table';

export interface MappedCreateNotificationConfigsSmsInput {
  status: boolean;
  message?: string | null;
  type?: SMSType;
  templateName?: string | null;
}

export const mapCreateNotificationConfigsSmsInput = (
  input: MappedCreateNotificationConfigsSmsInput
): CreateSMSConfigRestInputDTOV1 => ({
  sms_type: input.type ?? 'PLAIN_TEXT',
  status_type: convertBooleanToStatus(input.status),
  message: input.message,
  template_name: input.templateName,
});
