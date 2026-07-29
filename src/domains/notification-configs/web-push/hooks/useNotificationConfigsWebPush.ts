import { useNotificationGetWebPushConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { mapNotificationConfigsWebPush } from '../mappers/notification-configs-web-push.mapper';

export type OriginalQueryOptions = Parameters<typeof useNotificationGetWebPushConfig>;

export const useNotificationConfigsWebPush = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useNotificationGetWebPushConfig(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('webPush', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsWebPush(data),
      enabled: Boolean(id),
    },
  });
