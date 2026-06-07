import type { WebPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsWebPush {
  id: string;
  message: string;
  status: boolean;
  title?: string | null;
  iconUrl?: string | null;
  badgeUrl?: string | null;
  clickUrl?: string | null;
  tag?: string | null;
  // isArchived: boolean;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsWebPush = (
  webPush: WebPushConfigOutputDTOV1
): MappedNotificationConfigsWebPush => ({
  id: webPush.web_push_config_uuid,
  message: webPush.message,
  status: convertStatusToBoolean(webPush.status_type),
  title: webPush.title,
  iconUrl: webPush.icon_url,
  badgeUrl: webPush.badge_url,
  clickUrl: webPush.click_url,
  tag: webPush.tag,
  // isArchived: webPush.is_archived,
  // originId: webPush.origin_uuid,
  createdAt: webPush.created_at,
  updatedAt: webPush.updated_at,
  createdByAdmin: webPush.created_by_admin,
  updatedByAdmin: webPush.updated_by_admin,
});
