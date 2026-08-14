import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { reportUpdateManualTrade } from '@/api/generated/api';

import {
  mapUpdateManualTradeInput,
  type MappedUpdateManualTradeInput,
} from '../mappers/update-manual-trade.mapper';

/** The body the endpoint takes, plus the trade it is sent for. */
export interface UpdateManualTradeInput extends MappedUpdateManualTradeInput {
  id: string;
}

type OnSuccessCallback = (data: void, variables: UpdateManualTradeInput, context: unknown) => void;

type UseUpdateManualTradeOptions = Omit<
  UseMutationOptions<void, any, UpdateManualTradeInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateManualTrade = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateManualTradeOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, UpdateManualTradeInput, unknown>({
    mutationKey: ['reportUpdateManualTrade'],
    mutationFn: ({ id, ...input }) =>
      reportUpdateManualTrade(id, mapUpdateManualTradeInput(input), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['manual-trades'] });
    },
    ...options,
  });
};
