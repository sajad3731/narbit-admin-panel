import type { AppPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsAppPush {
  id: string;
  message: string;
  status: boolean;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsAppPush = (appPush: AppPushConfigOutputDTOV1) => ({
  id: appPush.app_push_config_uuid,
  message: appPush.message,
  status: convertStatusToBoolean(appPush.status_type),
  createdAt: appPush.created_at,
  updatedAt: appPush.updated_at,
  createdByAdmin: appPush.created_by_admin,
  updatedByAdmin: appPush.updated_by_admin,
});
