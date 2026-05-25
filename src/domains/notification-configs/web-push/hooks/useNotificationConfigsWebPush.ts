import { useGetWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsWebPush } from '../mappers/notification-configs-web-push.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidGet
>;

export const useNotificationConfigsWebPush = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidGet(id ?? '', {
    query: {
      queryKey: ['notifications', 'webPush', id],
      ...options?.query,
      select: (data) => mapNotificationConfigsWebPush(data),
      enabled: Boolean(id),
    },
  });
