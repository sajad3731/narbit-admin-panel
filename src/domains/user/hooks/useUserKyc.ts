import { useUserGetUserKyc } from '@/api/generated/api';

import { userKeys } from '../user.keys';

export const useUserKyc = (userUuid?: string | null) =>
  useUserGetUserKyc(userUuid ?? '', {
    query: {
      enabled: Boolean(userUuid),
      queryKey: userKeys.kyc(userUuid),
      select: (data) => data,
    },
  });
