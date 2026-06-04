import { useGetUserKycApiV1AdminUsersUserUuidKycGet } from 'src/api/generated/api';

export const useUserKyc = (userUuid?: string | null) =>
  useGetUserKycApiV1AdminUsersUserUuidKycGet(userUuid ?? '', {
    query: {
      enabled: Boolean(userUuid),
      queryKey: ['user', 'kyc', userUuid],
      select: (data) => data,
    },
  });
