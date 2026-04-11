import { useGetUserApiV1AdminUsersUserUuidGet } from 'src/api/generated/api';

import { mapUser } from '../mappers/user.mapper';

export const useUser = (userUuid: string) =>
  useGetUserApiV1AdminUsersUserUuidGet(userUuid, {
    query: {
      enabled: !!userUuid,
      select: mapUser,
    },
  });
