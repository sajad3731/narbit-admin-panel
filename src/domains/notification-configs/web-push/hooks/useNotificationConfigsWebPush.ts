import { useGetWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsWebPush } from '../mappers/notification-configs-web-push.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidGet
>;

export const useNotificationConfigsWebPush = (id?: string, options?: OriginalQueryOptions[1]) =>
  useGetWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidGet(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => Object.values(data).map(mapNotificationConfigsWebPush),
      enabled: Boolean(id),
    },
  });
