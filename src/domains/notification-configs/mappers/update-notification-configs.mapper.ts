import type { UpdateNotificationConfigRestInputDTOV1 } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

export interface MappedUpdateNotificationConfigsInput {
  id: string;
  status: boolean;
  message?: string | null;
  smsId?: string | null;
  emailId?: string | null;
  webPushId?: string | null;
  appPushId?: string | null;
  mattermostId?: string | null;
  telegramId?: string | null;
  shouldPersist?: boolean;
  navigation_link?: string | null;
  image_url?: string | null;
}

export const mapUpdateNotificationConfigsInput = (
  input: MappedUpdateNotificationConfigsInput
): UpdateNotificationConfigRestInputDTOV1 & { notificationConfigUuid: string } => ({
  notificationConfigUuid: input.id,
  status_type: convertBooleanToStatus(input.status),
  message: input.message,
  sms_config_uuid: input.smsId,
  email_config_uuid: input.emailId,
  web_push_config_uuid: input.webPushId,
  app_push_config_uuid: input.appPushId,
  mattermost_config_uuid: input.mattermostId,
  telegram_config_uuid: input.telegramId,
  should_persist: input.shouldPersist,
  navigation_link: input.navigation_link,
  image_url: input.image_url,
});
