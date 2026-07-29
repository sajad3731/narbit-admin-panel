import { useUserGetUser } from '@/api/generated/api';

import { userKeys } from '../user.keys';
import { mapUser } from '../mappers/user.mapper';

export const useUser = (userUuid?: string | null) =>
  useUserGetUser(userUuid ?? '', {
    query: {
      enabled: Boolean(userUuid),
      queryKey: userKeys.detail(userUuid),
      select: mapUser,
    },
  });
