import { useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsAppPush } from '../mappers/notification-configs-app-push.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet
>;

export const useNotificationConfigsAppPush = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet(id ?? '', {
    query: {
      queryKey: ['notifications', 'appPush', id],
      ...options?.query,
      select: (data) => mapNotificationConfigsAppPush(data),
      enabled: Boolean(id),
    },
  });
