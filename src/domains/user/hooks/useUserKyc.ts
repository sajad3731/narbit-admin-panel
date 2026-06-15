import { useGetUserKycApiV1AdminUsersUserUuidKycGet } from 'src/api/generated/api';

import { userKeys } from '../user.keys';

export const useUserKyc = (userUuid?: string | null) =>
  useGetUserKycApiV1AdminUsersUserUuidKycGet(userUuid ?? '', {
    query: {
      enabled: Boolean(userUuid),
      queryKey: userKeys.kyc(userUuid),
      select: (data) => data,
    },
  });
