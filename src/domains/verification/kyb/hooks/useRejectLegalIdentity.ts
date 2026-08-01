import type { UseMutationOptions } from '@tanstack/react-query';
import type { RejectLegalIdentityRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userRejectLegalIdentity } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';

export interface MappedRejectLegalIdentityInput extends RejectLegalIdentityRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: void,
  variables: MappedRejectLegalIdentityInput,
  context: unknown
) => void;

type UseRejectLegalIdentityOptions = Omit<
  UseMutationOptions<void, any, MappedRejectLegalIdentityInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/** Allowed from any pre-ACTIVE state; the reason is stored on the request. */
export const useRejectLegalIdentity = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRejectLegalIdentityOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedRejectLegalIdentityInput, unknown>({
    mutationKey: ['userRejectLegalIdentity'],
    mutationFn: ({ id, ...data }: MappedRejectLegalIdentityInput) =>
      userRejectLegalIdentity(id, data, signal),
    onSuccess: (data, variables, context) => {
      // Status is a column in the table and a field in the request dialog.
      queryClient.invalidateQueries({ queryKey: kybKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: kybKeys.lists() });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
