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
      select: (data) => ({
        rows: data.items?.map(mapSearchUsers) ?? [],
        total: data.total ?? 0,
        page: data.page,
        perPage: data.page_size ?? 0,
      }),
    },
  });
