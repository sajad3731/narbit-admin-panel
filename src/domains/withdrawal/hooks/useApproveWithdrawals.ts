import type { UseMutationOptions } from '@tanstack/react-query';
import type { FiatWithdrawOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { approveFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidApprovePatch } from 'src/api/generated/api';

type OnSuccessCallback = (
  data: FiatWithdrawOutputDTOV1,
  variables: string,
  context: unknown
) => void;

type UseApproveDepositOptions = Omit<
  UseMutationOptions<FiatWithdrawOutputDTOV1, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useApproveWithdrawal = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseApproveDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatWithdrawOutputDTOV1, any, string, unknown>({
    mutationKey: ['approveFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidApprovePatch'],
    mutationFn: (id) =>
      approveFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidApprovePatch(id, {}, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
    },
    ...options,
  });
};
