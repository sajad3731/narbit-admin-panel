import type { UseMutationOptions } from '@tanstack/react-query';
import type { RejectWithdrawRestInputDTOV1, WithdrawOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoRejectWithdraw } from '@/api/generated/api';

/** The body the endpoint takes, plus the withdrawal it is sent for. */
export interface RejectCryptoWithdrawalInput extends RejectWithdrawRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: WithdrawOutputDTOV1,
  variables: RejectCryptoWithdrawalInput,
  context: unknown
) => void;

type UseRejectCryptoWithdrawalOptions = Omit<
  UseMutationOptions<WithdrawOutputDTOV1, any, RejectCryptoWithdrawalInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRejectCryptoWithdrawal = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRejectCryptoWithdrawalOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<WithdrawOutputDTOV1, any, RejectCryptoWithdrawalInput, unknown>({
    mutationKey: ['cryptoRejectWithdraw'],
    mutationFn: ({ id, ...data }) => cryptoRejectWithdraw(id, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-withdrawals'] });
    },
    ...options,
  });
};
