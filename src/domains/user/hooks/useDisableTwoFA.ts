import { useMutation, useQueryClient } from '@tanstack/react-query';

import { disableTwoFactorApiV1AdminUsersUserUuidTwoFactorDisablePost } from 'src/api/generated/api';

import { userKeys } from '../user.keys';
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
      // 2FA state is only shown on the user's detail page, not the list.
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
      onSuccess?.();
    },
  });
};
