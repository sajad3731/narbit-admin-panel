import type { MappedUserLevelInput } from '../mappers/user-level.mapper';

import { useMutation } from '@tanstack/react-query';

import { updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch } from 'src/api/generated/api';

import { mapUserLevelInput } from '../mappers/user-level.mapper';

export const useUpdateUserKycLevel = () =>
  useMutation({
    mutationFn: (rawData: MappedUserLevelInput) => {
      const mappedData = mapUserLevelInput(rawData);
      return updateUserKycLevelApiV1AdminUsersUserUuidKycLevelPatch(rawData.userId, mappedData);
    },
  });
