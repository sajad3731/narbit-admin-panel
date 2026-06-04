import { useGetSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsSms } from '../mappers/notification-configs-sms.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidGet
>;

export const useNotificationConfigsSms = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useGetSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidGet(id ?? '', {
    query: {
      queryKey: ['notifications', 'sms', id],
      ...options?.query,
      select: (data) => mapNotificationConfigsSms(data),
      enabled: Boolean(id),
    },
  });
