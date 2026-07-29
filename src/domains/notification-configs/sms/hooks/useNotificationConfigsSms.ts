import { useNotificationGetSmsConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { mapNotificationConfigsSms } from '../mappers/notification-configs-sms.mapper';

export type OriginalQueryOptions = Parameters<typeof useNotificationGetSmsConfig>;

export const useNotificationConfigsSms = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useNotificationGetSmsConfig(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('sms', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsSms(data),
      enabled: Boolean(id),
    },
  });
