import { useSearchUsersApiV1AdminUsersGet } from 'src/api/generated/api';

import {
  mapSearchUsers,
  mapSearchUsersInput,
  type MappedSearchUsersInput,
} from '../mappers/search-users.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchUsersApiV1AdminUsersGet>;

export const useSearchUsers = (
  params?: MappedSearchUsersInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchUsersApiV1AdminUsersGet(params ? mapSearchUsersInput(params) : undefined, {
    query: {
      queryKey: ['users', params],
      ...options?.query,
      select: ({ items, total }) => ({
        rows: items?.map(mapSearchUsers) ?? [],
        total,
      }),
    },
  });
