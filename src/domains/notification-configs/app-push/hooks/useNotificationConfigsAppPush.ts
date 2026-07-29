import { useNotificationGetAppPushConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { mapNotificationConfigsAppPush } from '../mappers/notification-configs-app-push.mapper';

export type OriginalQueryOptions = Parameters<typeof useNotificationGetAppPushConfig>;

export const useNotificationConfigsAppPush = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useNotificationGetAppPushConfig(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('appPush', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsAppPush(data),
      enabled: Boolean(id),
    },
  });
