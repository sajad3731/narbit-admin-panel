import { useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsAppPush } from '../mappers/notification-configs-app-push.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet
>;

export const useNotificationConfigsAppPush = (id?: string, options?: OriginalQueryOptions[1]) =>
  useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => Object.values(data).map(mapNotificationConfigsAppPush),
      enabled: Boolean(id),
    },
  });
