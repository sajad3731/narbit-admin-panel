import type { MapUser } from '../mappers/user.mapper';
import type { SearchUsersApiV1AdminUsersGetParams } from 'src/api/generated/api';

import { useSearchUsersApiV1AdminUsersGet } from 'src/api/generated/api';

import { mapUser } from '../mappers/user.mapper';

export type MappedUser = ReturnType<typeof mapUser>;

export type UseUsers = {
  rows: MapUser[];
  total: number;
  page: number;
  perPage: number;
};

export const useUsers = (params?: SearchUsersApiV1AdminUsersGetParams) =>
  useSearchUsersApiV1AdminUsersGet<UseUsers>(params, {
    query: {
      select: (data) => ({
        rows: data.items?.map(mapUser) ?? [],
        total: data.total ?? 0,
        page: data.page ?? 0,
        perPage: data.page_size ?? 0,
      }),
    },
  });
