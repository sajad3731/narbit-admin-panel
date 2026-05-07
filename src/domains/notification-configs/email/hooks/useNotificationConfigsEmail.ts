import { useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsEmail } from '../mappers/notification-configs-email.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet
>;

export const useNotificationConfigsEmail = (id?: string, options?: OriginalQueryOptions[1]) =>
  useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => Object.values(data).map(mapNotificationConfigsEmail),
      enabled: Boolean(id),
    },
  });
