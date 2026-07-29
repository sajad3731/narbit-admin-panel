import { useNotificationSearchNotificationConfigs } from '@/api/generated/api';

import { notificationKeys } from '../notification-configs.keys';
import {
  mapSearchNotificationConfigs,
  mapSearchNotificationConfigsInput,
  type MappedSearchNotificationConfigsInput,
} from '../mappers/search-notification-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useNotificationSearchNotificationConfigs>;

export const useSearchNotificationConfigs = (
  params?: MappedSearchNotificationConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useNotificationSearchNotificationConfigs(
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
