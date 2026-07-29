import { useNotificationGetNotificationConfig } from '@/api/generated/api';

import { notificationKeys } from '../notification-configs.keys';
import { mapNotificationConfigs } from '../mappers/notification-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useNotificationGetNotificationConfig>;

export const useNotificationConfigs = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useNotificationGetNotificationConfig(id ?? '', {
    query: {
      queryKey: notificationKeys.config(id),
      ...options?.query,
      select: (data) => mapNotificationConfigs(data),
      enabled: Boolean(id),
    },
  });
