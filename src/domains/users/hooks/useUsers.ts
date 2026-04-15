// useUsers.ts
import type { SearchUsersApiV1AdminUsersGetParams } from 'src/api/generated/api';

import { useSearchUsersApiV1AdminUsersGet } from 'src/api/generated/api';

import { mapUser } from '../mappers/user.mapper';

export type MappedUser = ReturnType<typeof mapUser>;

export const useUsers = (params?: SearchUsersApiV1AdminUsersGetParams) =>
  useSearchUsersApiV1AdminUsersGet<MappedUser[]>(params, {
    query: {
      select: (data) => data.items?.map(mapUser) ?? [],
    },
  });
