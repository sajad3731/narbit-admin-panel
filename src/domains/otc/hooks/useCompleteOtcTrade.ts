import type { UseMutationOptions } from '@tanstack/react-query';
import type { OTCTradeOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcCompleteOtcTrade } from '@/api/generated/api';

import {
  mapCompleteOtcTradeInput,
  type MappedCompleteOtcTradeInput,
} from '@/domains/otc/mappers/complete-otc-trade.mapper';

type OnSuccessCallback = (
  data: OTCTradeOutputDTOV1,
  variables: MappedCompleteOtcTradeInput,
  context: unknown
) => void;

type UseCompleteOtcTradeOptions = Omit<
  UseMutationOptions<OTCTradeOutputDTOV1, any, MappedCompleteOtcTradeInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCompleteOtcTrade = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCompleteOtcTradeOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<OTCTradeOutputDTOV1, any, MappedCompleteOtcTradeInput, unknown>({
    mutationKey: ['otcCompleteOtcTrade'],
    mutationFn: (input) =>
      otcCompleteOtcTrade(input.otc_trade_uuid, mapCompleteOtcTradeInput(input), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // The trade leaves AWAITING_FULFILLMENT: the trade lists and the open
      // detail (`['otc-trades', 'trade', uuid]`) all refetch.
      queryClient.invalidateQueries({ queryKey: ['otc-trades'] });
    },
    ...options,
  });
};
