import { useSearchNotificationConfigsApiV1AdminNotificationConfigsGet } from 'src/api/generated/api';

import { notificationKeys } from '../notification-configs.keys';
import {
  mapSearchNotificationConfigs,
  mapSearchNotificationConfigsInput,
  type MappedSearchNotificationConfigsInput,
} from '../mappers/search-notification-configs.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchNotificationConfigsApiV1AdminNotificationConfigsGet
>;

export const useSearchNotificationConfigs = (
  params?: MappedSearchNotificationConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchNotificationConfigsApiV1AdminNotificationConfigsGet(
    params ? mapSearchNotificationConfigsInput(params) : undefined,
    {
      query: {
        queryKey: notificationKeys.list(params),
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchNotificationConfigs) ?? [],
        }),
      },
    }
  );
