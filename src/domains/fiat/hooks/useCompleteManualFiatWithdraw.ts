import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  BodyFiatCompleteManualFiatWithdraw,
  FiatWithdrawOutputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fiatCompleteManualFiatWithdraw } from '@/api/generated/api';

/** The body the endpoint takes, plus the withdrawal it is sent for. */
export interface CompleteManualFiatWithdrawInput extends BodyFiatCompleteManualFiatWithdraw {
  id: string;
}

type OnSuccessCallback = (
  data: FiatWithdrawOutputDTOV1,
  variables: CompleteManualFiatWithdrawInput,
  context: unknown
) => void;

type UseCompleteManualFiatWithdrawOptions = Omit<
  UseMutationOptions<FiatWithdrawOutputDTOV1, any, CompleteManualFiatWithdrawInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCompleteManualFiatWithdraw = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCompleteManualFiatWithdrawOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatWithdrawOutputDTOV1, any, CompleteManualFiatWithdrawInput, unknown>({
    mutationKey: ['fiatCompleteManualFiatWithdraw'],
    mutationFn: ({ id, ...data }) => fiatCompleteManualFiatWithdraw(id, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
    },
    ...options,
  });
};