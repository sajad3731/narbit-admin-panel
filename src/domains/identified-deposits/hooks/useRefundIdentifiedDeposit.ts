import type { RefundIdentifiedDepositRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fiatRefundIdentifiedDeposit } from '@/api/generated/api';

import { invalidateAfterIdentifiedDepositChange } from './internal-invalidations';

export type RefundIdentifiedDepositVariables = RefundIdentifiedDepositRestInputDTOV1 & {
  id: string;
};

/** Without an `amount` the backend refunds the whole deposit. */
export const useRefundIdentifiedDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['fiatRefundIdentifiedDeposit'],
    mutationFn: ({ id, ...body }: RefundIdentifiedDepositVariables) =>
      fiatRefundIdentifiedDeposit(id, body),
    onSuccess: () => invalidateAfterIdentifiedDepositChange(queryClient),
  });
};
