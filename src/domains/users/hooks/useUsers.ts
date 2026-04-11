import { useGetUserApiV1AdminUsersUserUuidGet } from 'src/api/generated/api';

import { mapUser } from '../mappers/user.mapper';

export const useUsers = (params?: any) =>
  useGetUserApiV1AdminUsersUserUuidGet(params, {
    query: {
      select: (data: any) => data.items?.map(mapUser) ?? [],
    },
  });
