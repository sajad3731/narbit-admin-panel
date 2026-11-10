import type {
  CompleteGiftCardOrderRestInputDTOV1,
  GiftCardCodeRestInputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { cardServiceGetGiftCardOrder } from '@/api/generated/api';
import { useTranslate } from '@/locales';

import {
  addCode,
  claimOrder,
  completeOrder,
  forceReleaseOrder,
  rejectOrder,
  releaseOrder,
  voidCode,
} from '../api/endpoints';
import { getMessage, getStatus, isDuplicateCodeError, isOrderConflict } from '../utils/api-errors';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useOrder = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.order(id),
    queryFn: ({ signal }) => cardServiceGetGiftCardOrder(id!, signal),
    enabled: Boolean(id),
    staleTime: 0,
  });

// ----------------------------------------------------------------------

/**
 * Shared by every order command. Success or failure, the order may have moved, so it
 * is always reloaded; a conflict also says why. A duplicate code is left to the form.
 * Any other 409, and any 404, which the axios interceptor never toasts (say a ledger
 * account missing at settlement), gets the server's own wording.
 *
 * `gcTime: 0` drops the mutation from the cache as soon as it settles: the variables
 * of complete and add-code hold plain codes, and the default would keep them in memory
 * for five minutes.
 */
const useOrderMutation = <TVariables, TData>(
  orderId: string | undefined,
  mutationFn: (variables: TVariables) => Promise<TData>,
  conflictMessage = 'gift-card.conflict'
) => {
  const queryClient = useQueryClient();
  const { t } = useTranslate('messages');

  return useMutation({
    mutationFn,
    gcTime: 0,
    onError: (error) => {
      const status = getStatus(error);

      if (isOrderConflict(error)) {
        toast.warning(t(conflictMessage));
      } else if (status === 404 || (status === 409 && !isDuplicateCodeError(error))) {
        toast.error(getMessage(error) ?? t('errors.default'));
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: giftCardKeys.order(orderId) });
      queryClient.invalidateQueries({ queryKey: giftCardKeys.queueAll });
    },
  });
};

export const useClaimOrder = (orderId?: string) =>
  useOrderMutation(orderId, claimOrder, 'gift-card.claim-lost');

export const useReleaseOrder = (orderId: string) =>
  useOrderMutation(orderId, () => releaseOrder(orderId));

export const useForceReleaseOrder = (orderId: string) =>
  useOrderMutation(orderId, (reason: string) => forceReleaseOrder(orderId, reason));

export const useRejectOrder = (orderId: string) =>
  useOrderMutation(orderId, (reason: string) => rejectOrder(orderId, reason));

export const useCompleteOrder = (orderId: string) =>
  useOrderMutation(orderId, (input: CompleteGiftCardOrderRestInputDTOV1) =>
    completeOrder(orderId, input)
  );

export const useVoidCode = (orderId: string) =>
  useOrderMutation(orderId, ({ codeId, reason }: { codeId: string; reason: string }) =>
    voidCode(codeId, reason)
  );

export const useAddCode = (orderId: string) =>
  useOrderMutation(orderId, (code: GiftCardCodeRestInputDTOV1) => addCode(orderId, code));
