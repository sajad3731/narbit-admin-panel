import type { MappedUserLevelInput } from '../mappers/update-level.mapper';

import { useMutation } from '@tanstack/react-query';

import { updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch } from 'src/api/generated/api';

import { mapUserLevelInput } from '../mappers/update-level.mapper';

export const useUpdateLevel = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: (rawData: MappedUserLevelInput) => {
      const mappedData = mapUserLevelInput(rawData);
      return updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch(rawData.id, mappedData);
    },
    onSuccess,
  });
