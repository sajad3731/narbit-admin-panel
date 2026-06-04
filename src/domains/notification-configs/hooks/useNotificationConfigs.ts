import { useGetNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigs } from '../mappers/notification-configs.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidGet
>;

export const useNotificationConfigs = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useGetNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidGet(id ?? '', {
    query: {
      queryKey: ['notifications', 'notification', id],
      ...options?.query,
      select: (data) => mapNotificationConfigs(data),
      enabled: Boolean(id),
    },
  });
