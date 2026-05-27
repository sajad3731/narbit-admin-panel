import type { MappedSearchUserEventsInput } from '../mappers/search-user-events.mapper';

import { useSearchUserEventsApiV1AdminUsersUserUuidEventsGet } from 'src/api/generated/api';

import {
  mapSearchUserEvents,
  mapSearchUserEventsInput,
} from '../mappers/search-user-events.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useSearchUserEventsApiV1AdminUsersUserUuidEventsGet
>;

export const useSearchUserEvents = (
  id: OriginalQueryOptions[0],
  params?: MappedSearchUserEventsInput,
  options?: OriginalQueryOptions[2]
) =>
  useSearchUserEventsApiV1AdminUsersUserUuidEventsGet(
    id,
    params ? mapSearchUserEventsInput(params) : undefined,
    {
      query: {
        queryKey: ['users', 'event', id],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchUserEvents) ?? [],
        }),
      },
    }
  );
