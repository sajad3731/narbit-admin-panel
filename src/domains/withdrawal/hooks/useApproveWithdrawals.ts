import type { UseMutationOptions } from '@tanstack/react-query';
import type { FiatDepositOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { approveFiatDepositApiV1AdminFiatDepositsFiatDepositUuidApprovePatch } from 'src/api/generated/api';

type OnSuccessCallback = (
  data: FiatDepositOutputDTOV1,
  variables: string,
  context: unknown
) => void;

type UseApproveDepositOptions = Omit<
  UseMutationOptions<FiatDepositOutputDTOV1, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useApproveWithdrawal = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseApproveDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatDepositOutputDTOV1, any, string, unknown>({
    mutationKey: ['approveFiatDepositApiV1AdminFiatDepositsFiatDepositUuidApprovePatch'],
    mutationFn: (id) =>
      approveFiatDepositApiV1AdminFiatDepositsFiatDepositUuidApprovePatch(id, {}, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['deposits'] });
    },
    ...options,
  });
};
