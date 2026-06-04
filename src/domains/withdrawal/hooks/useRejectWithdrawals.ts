import type { UseMutationOptions } from '@tanstack/react-query';
import type { FiatWithdrawOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { rejectFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidRejectPatch } from 'src/api/generated/api';

import {
  mapRejectWithdrawalInput,
  type MappedRejectWithdrawalInput,
} from '../mappers/reject-withdrawals.mapper';

type OnSuccessCallback = (
  data: FiatWithdrawOutputDTOV1,
  variables: MappedRejectWithdrawalInput,
  context: unknown
) => void;

type UseRejectDepositOptions = Omit<
  UseMutationOptions<FiatWithdrawOutputDTOV1, any, MappedRejectWithdrawalInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRejectWithdrawal = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRejectDepositOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatWithdrawOutputDTOV1, any, MappedRejectWithdrawalInput, unknown>({
    mutationKey: ['rejectFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidRejectPatch'],
    mutationFn: (rawData) => {
      const { id, ...rest } = mapRejectWithdrawalInput(rawData);
      return rejectFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidRejectPatch(
        id,
        rest,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
    },
    ...options,
  });
};
