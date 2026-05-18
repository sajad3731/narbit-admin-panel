import { useGetUserApiV1AdminUsersUserUuidGet } from 'src/api/generated/api';

import { mapUser } from '../mappers/user.mapper';

export const useUser = (userUuid?: string | null) =>
  useGetUserApiV1AdminUsersUserUuidGet(userUuid ?? '', {
    query: {
      enabled: Boolean(userUuid),
      queryKey: ['users', 'user', userUuid],
      select: mapUser,
    },
  });
