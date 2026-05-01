import type { MappedUserSearchInput } from '../mappers/update-kyc.mapper';

import { useMutation } from '@tanstack/react-query';

import { updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch } from 'src/api/generated/api';

import { mapUserKycInput } from '../mappers/update-kyc.mapper';

export const useUpdateKyc = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: (rawData: MappedUserSearchInput) => {
      const mappedData = mapUserKycInput(rawData);
      return updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch(rawData.id, mappedData);
    },
    onSuccess,
  });
