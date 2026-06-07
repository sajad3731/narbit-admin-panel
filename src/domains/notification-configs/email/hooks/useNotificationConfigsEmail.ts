import { useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet } from 'src/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { mapNotificationConfigsEmail } from '../mappers/notification-configs-email.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet
>;

export const useNotificationConfigsEmail = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('email', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsEmail(data),
      enabled: Boolean(id),
    },
  });
