import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateUserStatusApiV1AdminUsersUserUuidStatusPatch } from 'src/api/generated/api';

import { userKeys } from '../user.keys';
import { mapUserStatusInput, type MappedUserStatusInput } from '../mappers/update-status.mapper';

export const useUpdateStatus = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rawData: MappedUserStatusInput) => {
      const { userUuid, ...mappedData } = mapUserStatusInput(rawData);
      return updateUserStatusApiV1AdminUsersUserUuidStatusPatch(userUuid, mappedData);
    },
    onSuccess: (_data, variables, _context) => {
      // Status shows in both the user's detail and the searchable list.
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      onSuccess?.();
    },
  });
};
