import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateUserStatusApiV1AdminUsersUserUuidStatusPatch } from 'src/api/generated/api';

import { mapUserStatusInput, type MappedUserStatusInput } from '../mappers/update-status.mapper';

export const useUpdateStatus = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rawData: MappedUserStatusInput) => {
      const { userUuid, ...mappedData } = mapUserStatusInput(rawData);
      return updateUserStatusApiV1AdminUsersUserUuidStatusPatch(userUuid, mappedData);
    },
    onSuccess: (_data, variables, _context) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'user', variables.id] });
      onSuccess?.();
    },
  });
};
