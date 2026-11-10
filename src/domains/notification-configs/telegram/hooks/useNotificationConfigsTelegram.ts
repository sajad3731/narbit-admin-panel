import { useNotificationGetTelegramConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { mapNotificationConfigsTelegram } from '../mappers/notification-configs-telegram.mapper';

export type OriginalQueryOptions = Parameters<typeof useNotificationGetTelegramConfig>;

export const useNotificationConfigsTelegram = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useNotificationGetTelegramConfig(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('telegram', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsTelegram(data),
      enabled: Boolean(id),
    },
  });
