import type { UseMutationOptions } from '@tanstack/react-query';
import type { FiatDepositOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch } from 'src/api/generated/api';

import {
  mapRejectDepositInput,
  type MappedRejectDepositInput,
} from '../mappers/reject-deposit.mapper';

type OnSuccessCallback = (
  data: FiatDepositOutputDTOV1,
  variables: MappedRejectDepositInput,
  context: unknown
) => void;

type UseRejectDepositOptions = Omit<
  UseMutationOptions<FiatDepositOutputDTOV1, any, MappedRejectDepositInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRejectDeposit = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRejectDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatDepositOutputDTOV1, any, MappedRejectDepositInput, unknown>({
    mutationKey: ['rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch'],
    mutationFn: (rawData) => {
      const { id, ...rest } = mapRejectDepositInput(rawData);
      return rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch(id, rest, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['deposits'] });
    },
    ...options,
  });
};
