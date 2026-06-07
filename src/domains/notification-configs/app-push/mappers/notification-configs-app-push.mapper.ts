import type { AppPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsAppPush {
  id: string;
  message: string;
  status: boolean;
  title?: string | null;
  imageUrl?: string | null;
  clickAction?: string | null;
  androidChannelId?: string | null;
  sound?: string | null;
  priority?: string;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsAppPush = (
  appPush: AppPushConfigOutputDTOV1
): MappedNotificationConfigsAppPush => ({
  id: appPush.app_push_config_uuid,
  message: appPush.message,
  status: convertStatusToBoolean(appPush.status_type),
  title: appPush.title,
  imageUrl: appPush.image_url,
  clickAction: appPush.click_action,
  androidChannelId: appPush.android_channel_id,
  sound: appPush.sound,
  priority: appPush.priority,
  createdAt: appPush.created_at,
  updatedAt: appPush.updated_at,
  createdByAdmin: appPush.created_by_admin,
  updatedByAdmin: appPush.updated_by_admin,
});
