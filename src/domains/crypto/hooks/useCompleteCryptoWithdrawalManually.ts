import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  CompleteWithdrawManuallyRestInputDTOV1,
  WithdrawOutputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoCompleteWithdrawManually } from '@/api/generated/api';

/** The body the endpoint takes, plus the withdrawal it is sent for. */
export interface CompleteCryptoWithdrawalManuallyInput extends CompleteWithdrawManuallyRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: WithdrawOutputDTOV1,
  variables: CompleteCryptoWithdrawalManuallyInput,
  context: unknown
) => void;

type UseCompleteCryptoWithdrawalManuallyOptions = Omit<
  UseMutationOptions<WithdrawOutputDTOV1, any, CompleteCryptoWithdrawalManuallyInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Records a transfer the admin made from a wallet of their own. The amount is
 * not part of the body: the ledger settles what was blocked when the user asked
 * for the withdrawal, never a figure typed here.
 */
export const useCompleteCryptoWithdrawalManually = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCompleteCryptoWithdrawalManuallyOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<WithdrawOutputDTOV1, any, CompleteCryptoWithdrawalManuallyInput, unknown>({
    mutationKey: ['cryptoCompleteWithdrawManually'],
    mutationFn: ({ id, ...data }) => cryptoCompleteWithdrawManually(id, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-withdrawals'] });
    },
    ...options,
  });
};
