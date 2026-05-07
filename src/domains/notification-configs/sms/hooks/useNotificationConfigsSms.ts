import { useGetSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidGet } from 'src/api/generated/api';

import { mapNotificationConfigsSms } from '../mappers/notification-configs-sms.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidGet
>;

export const useNotificationConfigsSms = (id?: string, options?: OriginalQueryOptions[1]) =>
  useGetSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidGet(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => Object.values(data).map(mapNotificationConfigsSms),
      enabled: Boolean(id),
    },
  });
