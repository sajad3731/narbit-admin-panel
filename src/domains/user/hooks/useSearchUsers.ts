import type { MappedSearchUsers } from '../mappers/search-users.mapper';
import type { SearchUsersApiV1AdminUsersGetParams } from 'src/api/generated/api';

import { useSearchUsersApiV1AdminUsersGet } from 'src/api/generated/api';

import { mapSearchUsers } from '../mappers/search-users.mapper';

export type UseSearchUsers = {
  rows: MappedSearchUsers[];
  total: number;
  page: number;
  perPage: number;
};

export const useSearchUsers = (params?: SearchUsersApiV1AdminUsersGetParams) =>
  useSearchUsersApiV1AdminUsersGet<UseSearchUsers>(params, {
    query: {
      select: (data) => ({
        rows: data.items?.map(mapSearchUsers) ?? [],
        total: data.total ?? 0,
        page: data.page ?? 0,
        perPage: data.page_size ?? 0,
      }),
    },
  });
