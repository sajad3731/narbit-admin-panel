import type { UseMutationOptions } from '@tanstack/react-query';
import type { FiatDepositOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch } from 'src/api/generated/api';

import {
  mapRejectWithdrawalInput,
  type MappedRejectWithdrawalInput,
} from '../mappers/reject-withdrawals.mapper';

type OnSuccessCallback = (
  data: FiatDepositOutputDTOV1,
  variables: MappedRejectWithdrawalInput,
  context: unknown
) => void;

type UseRejectDepositOptions = Omit<
  UseMutationOptions<FiatDepositOutputDTOV1, any, MappedRejectWithdrawalInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRejectWithdrawal = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRejectDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatDepositOutputDTOV1, any, MappedRejectWithdrawalInput, unknown>({
    mutationKey: ['rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch'],
    mutationFn: (rawData) => {
      const { id, ...rest } = mapRejectWithdrawalInput(rawData);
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
