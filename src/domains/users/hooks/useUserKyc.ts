import { useMutation } from '@tanstack/react-query';

import { getUserKycApiV1AdminUsersUserUuidKycGet } from 'src/api/generated/api';

import { kycMapper } from '../mappers/user-kyc.mapper';

export const useGetUserKyc = () =>
  useMutation({
    mutationFn: (userId: string) => getUserKycApiV1AdminUsersUserUuidKycGet(userId),
    onSuccess: (data, variables, onMutateResult, context) => kycMapper(data),
  });
