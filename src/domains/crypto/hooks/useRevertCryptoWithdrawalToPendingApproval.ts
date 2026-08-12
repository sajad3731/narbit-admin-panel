import type { UseMutationOptions } from '@tanstack/react-query';
import type { WithdrawOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoRevertWithdrawToPendingApproval } from '@/api/generated/api';

type OnSuccessCallback = (data: WithdrawOutputDTOV1, variables: string, context: unknown) => void;

type UseRevertCryptoWithdrawalToPendingApprovalOptions = Omit<
  UseMutationOptions<WithdrawOutputDTOV1, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Puts a withdrawal that could not go through — the hot wallet ran dry, the
 * broadcast failed — back in front of an admin, so it can be decided again.
 * Takes the withdrawal's id and nothing else.
 */
export const useRevertCryptoWithdrawalToPendingApproval = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRevertCryptoWithdrawalToPendingApprovalOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<WithdrawOutputDTOV1, any, string, unknown>({
    mutationKey: ['cryptoRevertWithdrawToPendingApproval'],
    mutationFn: (id) => cryptoRevertWithdrawToPendingApproval(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-withdrawals'] });
    },
    ...options,
  });
};
