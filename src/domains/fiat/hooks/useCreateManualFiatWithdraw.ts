import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  CreateManualFiatWithdrawRestInputDTOV1,
  FiatWithdrawOutputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fiatCreateManualFiatWithdraw } from '@/api/generated/api';

type OnSuccessCallback = (
  data: FiatWithdrawOutputDTOV1,
  variables: CreateManualFiatWithdrawRestInputDTOV1,
  context: unknown
) => void;

type UseCreateManualFiatWithdrawOptions = Omit<
  UseMutationOptions<
    FiatWithdrawOutputDTOV1,
    any,
    CreateManualFiatWithdrawRestInputDTOV1,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateManualFiatWithdraw = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateManualFiatWithdrawOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    FiatWithdrawOutputDTOV1,
    any,
    CreateManualFiatWithdrawRestInputDTOV1,
    unknown
  >({
    mutationKey: ['fiatCreateManualFiatWithdraw'],
    mutationFn: (data) => fiatCreateManualFiatWithdraw(data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
    },
    ...options,
  });
};