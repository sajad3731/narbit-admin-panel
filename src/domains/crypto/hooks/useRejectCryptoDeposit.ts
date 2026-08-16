import type { UseMutationOptions } from '@tanstack/react-query';
import type { DepositOutputDTOV1, RejectDepositRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoRejectDeposit } from '@/api/generated/api';

/** The body the endpoint takes, plus the deposit it is sent for. */
export interface RejectCryptoDepositInput extends RejectDepositRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: DepositOutputDTOV1,
  variables: RejectCryptoDepositInput,
  context: unknown
) => void;

type UseRejectCryptoDepositOptions = Omit<
  UseMutationOptions<DepositOutputDTOV1, any, RejectCryptoDepositInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRejectCryptoDeposit = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRejectCryptoDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<DepositOutputDTOV1, any, RejectCryptoDepositInput, unknown>({
    mutationKey: ['cryptoRejectDeposit'],
    mutationFn: ({ id, ...data }) => cryptoRejectDeposit(id, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['crypto-deposits'] });
    },
    ...options,
  });
};
