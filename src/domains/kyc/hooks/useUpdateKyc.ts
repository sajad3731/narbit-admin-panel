import type { MappedUserSearchInput } from '../mappers/update-kyc.mapper';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch } from 'src/api/generated/api';

import { userKeys } from 'src/domains/user/user.keys';

import { mapUserKycInput } from '../mappers/update-kyc.mapper';

export const useUpdateKyc = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rawData: MappedUserSearchInput) => {
      const { userUuid, ...data } = mapUserKycInput(rawData);
      return updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch(userUuid, data);
    },
    onSuccess: (_data, variables) => {
      // Level shows on the detail page and in the user list; the documents live
      // in the user's KYC query. `['kyc']` refreshes the KYC-requests
      // table + stats. Ledger accounts are unaffected, so they are left alone.
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: userKeys.kyc(variables.id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['kyc'] });
      onSuccess?.();
    },
  });
};
