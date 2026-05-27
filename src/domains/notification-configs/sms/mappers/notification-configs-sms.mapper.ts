import type { SMSType, SMSConfigOutputDTOV1 } from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsSms {
  id: string;
  type: SMSType;
  status: boolean;
  templateName: string | null;
  message: string | null;
  // isArchived: boolean;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsSms = (
  sms: SMSConfigOutputDTOV1
): MappedNotificationConfigsSms => ({
  id: sms.sms_config_uuid,
  type: sms.sms_type,
  status: convertStatusToBoolean(sms.status_type),
  templateName: sms.template_name,
  message: sms.message,
  // isArchived: sms.is_archived,
  // originId: sms.origin_uuid,
  createdAt: sms.created_at,
  updatedAt: sms.updated_at,
  createdByAdmin: sms.created_by_admin,
  updatedByAdmin: sms.updated_by_admin,
});
