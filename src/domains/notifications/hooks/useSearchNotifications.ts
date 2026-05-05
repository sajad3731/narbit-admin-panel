import type { MappedSearchNotificationsInput } from '../mappers/search-notifications.mapper';

import { useSearchNotificationsApiV1AdminNotificationsGet } from 'src/api/generated/api';

import {
  mapSearchNotifications,
  mapSearchNotificationsInput,
} from '../mappers/search-notifications.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchNotificationsApiV1AdminNotificationsGet>;

export const useSearchNotifications = (
  params?: MappedSearchNotificationsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchNotificationsApiV1AdminNotificationsGet(
    params ? mapSearchNotificationsInput(params) : undefined,
    {
      query: {
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchNotifications) ?? [],
        }),
      },
    }
  );
