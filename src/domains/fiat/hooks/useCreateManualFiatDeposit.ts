import type { UseMutationOptions } from '@tanstack/react-query';
import type { FiatDepositOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fiatCreateManualFiatDeposit } from '@/api/generated/api';
import type {
  MappedCreateManualFiatDepositInput} from '../mappers/fiat.mappers';
import {
  mapCreateManualFiatDepositInput
} from '../mappers/fiat.mappers';

type OnSuccessCallback = (
  data: FiatDepositOutputDTOV1,
  variables: MappedCreateManualFiatDepositInput,
  context: unknown
) => void;

type UseCreateManualFiatDepositOptions = Omit<
  UseMutationOptions<FiatDepositOutputDTOV1, any, MappedCreateManualFiatDepositInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateManualFiatDeposit = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateManualFiatDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatDepositOutputDTOV1, any, MappedCreateManualFiatDepositInput, unknown>({
    mutationKey: ['fiatCreateManualFiatDeposit'],
    mutationFn: (input) =>
      fiatCreateManualFiatDeposit(mapCreateManualFiatDepositInput(input), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['deposits'] });
    },
    ...options,
  });
};
