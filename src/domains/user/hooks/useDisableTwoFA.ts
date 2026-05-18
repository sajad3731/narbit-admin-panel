import { useMutation, useQueryClient } from '@tanstack/react-query';

import { disableTwoFactorApiV1AdminUsersUserUuidTwoFactorDisablePost } from 'src/api/generated/api';

import {
  mapDisableTwoFA_Input,
  type MappedDisableTwoFA_Input,
} from '../mappers/disable-two-fa.mapper';

export const useDisableTwoFA = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rawData: MappedDisableTwoFA_Input) => {
      const mappedData = mapDisableTwoFA_Input(rawData);
      return disableTwoFactorApiV1AdminUsersUserUuidTwoFactorDisablePost(rawData.id, mappedData);
    },
    onSuccess: (_data, variables, _context) => {
      queryClient.invalidateQueries({ queryKey: ['users', 'user', variables.id] });
      onSuccess?.();
    },
  });
};
