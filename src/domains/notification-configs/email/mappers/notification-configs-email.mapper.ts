import type { EmailConfigOutputDTOV1 } from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsEmail {
  id: string;
  message: string;
  status: boolean;
  subject?: string | null;
  isHtml?: boolean;
  // isArchived: boolean;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsEmail = (
  email: EmailConfigOutputDTOV1
): MappedNotificationConfigsEmail => ({
  id: email.email_config_uuid,
  message: email.message,
  status: convertStatusToBoolean(email.status_type),
  subject: email.subject,
  isHtml: email.is_html,
  // isArchived: email.is_archived,
  // originId: email.origin_uuid,
  createdAt: email.created_at,
  updatedAt: email.updated_at,
  createdByAdmin: email.created_by_admin,
  updatedByAdmin: email.updated_by_admin,
});
