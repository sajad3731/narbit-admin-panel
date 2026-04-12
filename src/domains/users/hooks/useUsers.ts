import { useSearchUsersApiV1AdminUsersGet } from 'src/api/generated/api';

import { mapUser } from '../mappers/user.mapper';

export const useUsers = (params?: any) =>
  useSearchUsersApiV1AdminUsersGet(params, {
    query: {
      select: (data: any) => data.items?.map(mapUser) ?? [],
    },
  });
