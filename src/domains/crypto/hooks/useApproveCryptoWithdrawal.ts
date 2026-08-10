import type { UseMutationOptions } from '@tanstack/react-query';
import type { ApproveWithdrawRestInputDTOV1, WithdrawOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoApproveWithdraw } from '@/api/generated/api';

/** The body the endpoint takes, plus the withdrawal it is sent for. */
export interface ApproveCryptoWithdrawalInput extends ApproveWithdrawRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: WithdrawOutputDTOV1,
  variables: ApproveCryptoWithdrawalInput,
  context: unknown
) => void;

type UseApproveCryptoWithdrawalOptions = Omit<
  UseMutationOptions<WithdrawOutputDTOV1, any, ApproveCryptoWithdrawalInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useApproveCryptoWithdrawal = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseApproveCryptoWithdrawalOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<WithdrawOutputDTOV1, any, ApproveCryptoWithdrawalInput, unknown>({
    mutationKey: ['cryptoApproveWithdraw'],
    mutationFn: ({ id, ...data }) => cryptoApproveWithdraw(id, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-withdrawals'] });
    },
    ...options,
  });
};
