import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { reportCreateManualTrade } from '@/api/generated/api';

import {
  mapCreateManualTradeInput,
  type MappedCreateManualTradeInput,
} from '../mappers/create-manual-trade.mapper';

type OnSuccessCallback = (
  data: unknown,
  variables: MappedCreateManualTradeInput,
  context: unknown
) => void;

type UseCreateManualTradeOptions = Omit<
  UseMutationOptions<unknown, any, MappedCreateManualTradeInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateManualTrade = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateManualTradeOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, any, MappedCreateManualTradeInput, unknown>({
    mutationKey: ['reportCreateManualTrade'],
    mutationFn: (input) => reportCreateManualTrade(mapCreateManualTradeInput(input), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['manual-trades'] });
    },
    ...options,
  });
};
