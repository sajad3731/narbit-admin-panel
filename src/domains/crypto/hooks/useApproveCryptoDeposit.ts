import type { UseMutationOptions } from '@tanstack/react-query';
import type { ApproveDepositRestInputDTOV1, DepositOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoApproveDeposit } from '@/api/generated/api';

/** The body the endpoint takes, plus the deposit it is sent for. */
export interface ApproveCryptoDepositInput extends ApproveDepositRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: DepositOutputDTOV1,
  variables: ApproveCryptoDepositInput,
  context: unknown
) => void;

type UseApproveCryptoDepositOptions = Omit<
  UseMutationOptions<DepositOutputDTOV1, any, ApproveCryptoDepositInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useApproveCryptoDeposit = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseApproveCryptoDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<DepositOutputDTOV1, any, ApproveCryptoDepositInput, unknown>({
    mutationKey: ['cryptoApproveDeposit'],
    mutationFn: ({ id, ...data }) => cryptoApproveDeposit(id, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-deposits'] });
    },
    ...options,
  });
};
