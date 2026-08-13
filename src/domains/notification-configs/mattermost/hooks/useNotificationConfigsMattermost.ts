import { useNotificationGetMattermostConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { mapNotificationConfigsMattermost } from '../mappers/notification-configs-mattermost.mapper';

export type OriginalQueryOptions = Parameters<typeof useNotificationGetMattermostConfig>;

export const useNotificationConfigsMattermost = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useNotificationGetMattermostConfig(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('mattermost', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsMattermost(data),
      enabled: Boolean(id),
    },
  });
