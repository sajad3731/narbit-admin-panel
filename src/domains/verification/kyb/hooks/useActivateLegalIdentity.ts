import type { UseMutationOptions } from '@tanstack/react-query';
import type { ActivateLegalIdentityRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userActivateLegalIdentity } from '@/api/generated/api';
import { addPhoneCountryPrefix } from '@/utils/number';

import { userKeys } from '@/domains/user/user.keys';

import { kybKeys } from '../kyb.keys';

export interface MappedActivateLegalIdentityInput extends ActivateLegalIdentityRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: void,
  variables: MappedActivateLegalIdentityInput,
  context: unknown
) => void;

type UseActivateLegalIdentityOptions = Omit<
  UseMutationOptions<void, any, MappedActivateLegalIdentityInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Assigns the legal identity to the user behind `phone_number`, sets the
 * request to ACTIVE and the user's KYC level to LEGAL.
 */
export const useActivateLegalIdentity = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseActivateLegalIdentityOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedActivateLegalIdentityInput, unknown>({
    mutationKey: ['userActivateLegalIdentity'],
    mutationFn: ({ id, phone_number }: MappedActivateLegalIdentityInput) =>
      // The form holds the local `09…` form; the API wants `+98…`.
      userActivateLegalIdentity(
        id,
        { phone_number: addPhoneCountryPrefix(phone_number) ?? phone_number },
        signal
      ),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: kybKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: kybKeys.lists() });
      // The activated user's KYC level changes too, but the endpoint identifies
      // them by phone only — refresh the user table rather than a single detail.
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
