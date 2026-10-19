import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  OTCTradeOutputDTOV1,
  OtcCancelOtcLimitOrderMutationVariables,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcCancelOtcLimitOrder } from '@/api/generated/api';

type OnSuccessCallback = (
  data: OTCTradeOutputDTOV1,
  variables: OtcCancelOtcLimitOrderMutationVariables,
  context: unknown
) => void;

type UseCancelOtcLimitOrderOptions = Omit<
  UseMutationOptions<OTCTradeOutputDTOV1, any, OtcCancelOtcLimitOrderMutationVariables, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCancelOtcLimitOrder = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCancelOtcLimitOrderOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<OTCTradeOutputDTOV1, any, OtcCancelOtcLimitOrderMutationVariables, unknown>({
    mutationKey: ['otcCancelOtcLimitOrder'],
    mutationFn: ({ otcTradeUuid, data }) => otcCancelOtcLimitOrder(otcTradeUuid, data, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // The order leaves OPEN: the trade lists and the open detail refetch.
      queryClient.invalidateQueries({ queryKey: ['otc-trades'] });
    },
    ...options,
  });
};
