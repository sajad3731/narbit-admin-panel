import type { AppPushConfigOutputDTOV1 } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsAppPush {
  id: string;
  message: string;
  status: boolean;
  isArchived: boolean;
  originId: string | null;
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
  status: Boolean(appPush.status_type),
  isArchived: appPush.is_archived,
  originId: appPush.origin_uuid,
  createdAt: appPush.created_at,
  updatedAt: appPush.updated_at,
  createdByAdmin: appPush.created_by_admin,
  updatedByAdmin: appPush.updated_by_admin,
});
