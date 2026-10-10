import type { UseMutationOptions } from '@tanstack/react-query';
import type { CreateManualWithdrawRestInputDTOV1, WithdrawOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoCreateWithdrawManually } from '@/api/generated/api';

type OnSuccessCallback = (
  data: WithdrawOutputDTOV1,
  variables: CreateManualWithdrawRestInputDTOV1,
  context: unknown
) => void;

type UseCreateCryptoWithdrawManuallyOptions = Omit<
  UseMutationOptions<WithdrawOutputDTOV1, any, CreateManualWithdrawRestInputDTOV1, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateCryptoWithdrawManually = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateCryptoWithdrawManuallyOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<WithdrawOutputDTOV1, any, CreateManualWithdrawRestInputDTOV1, unknown>({
    mutationKey: ['cryptoCreateWithdrawManually'],
    mutationFn: (data) => cryptoCreateWithdrawManually(data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-withdrawals'] });
    },
    ...options,
  });
};
