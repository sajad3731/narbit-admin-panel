import type { MappedUserSearchInput } from '../mappers/update-kyc.mapper';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch } from 'src/api/generated/api';

import { mapUserKycInput } from '../mappers/update-kyc.mapper';

export const useUpdateKyc = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rawData: MappedUserSearchInput) => {
      const { userUuid, ...data } = mapUserKycInput(rawData);
      return updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch(userUuid, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kyc'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onSuccess?.();
    },
  });
};
