import { useMutation } from '@tanstack/react-query';

import { updateUserStatusApiV1AdminUsersUserUuidStatusPatch } from 'src/api/generated/api';

import { mapUserStatusInput, type MappedUserStatusInput } from '../mappers/update-status.mapper';

export const useUpdateStatus = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: (rawData: MappedUserStatusInput) => {
      const { userUuid, ...mappedData } = mapUserStatusInput(rawData);
      console.log('userUuid: ', userUuid);
      console.log('mappedData: ', mappedData);
      return updateUserStatusApiV1AdminUsersUserUuidStatusPatch(userUuid, mappedData);
    },
    onSuccess,
  });
