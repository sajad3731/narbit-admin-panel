import type { UpdateNotificationConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table-utils';

export interface MappedUpdateNotificationConfigsInput {
  id: string;
  status: boolean;
  smsId?: string | null;
  emailId?: string | null;
  webPushId?: string | null;
  appPushId?: string | null;
  shouldPersist?: boolean;
}

export const mapUpdateNotificationConfigsInput = (
  input: MappedUpdateNotificationConfigsInput
): UpdateNotificationConfigRestInputDTOV1 & { notificationConfigUuid: string } => ({
  notificationConfigUuid: input.id,
  status_type: convertBooleanToStatus(input.status),
  sms_config_uuid: input.smsId,
  email_config_uuid: input.emailId,
  web_push_config_uuid: input.webPushId,
  app_push_config_uuid: input.appPushId,
  should_persist: input.shouldPersist,
});
