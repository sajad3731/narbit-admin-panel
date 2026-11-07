import type { CompleteOrderInput, CodeInput } from '../api/types';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useTranslate } from '@/locales';

import {
  addCode,
  claimOrder,
  completeOrder,
  getOrder,
  getOrderEvents,
  rejectOrder,
  releaseOrder,
  voidCode,
} from '../api/endpoints';
import { isOrderConflict } from '../utils/api-errors';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useOrder = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.order(id),
    queryFn: ({ signal }) => getOrder(id!, signal),
    enabled: Boolean(id),
    staleTime: 0,
  });

export const useOrderEvents = (id?: string) =>
  useQuery({
    queryKey: [...giftCardKeys.order(id), 'events'],
    queryFn: ({ signal }) => getOrderEvents(id!, signal),
    enabled: Boolean(id),
    staleTime: 0,
  });

// ----------------------------------------------------------------------

/**
 * Shared by every order command. Success or failure, the order may have moved, so
 * it is always reloaded; a conflict also says why. `gcTime: 0` drops the mutation
 * from the cache as soon as it settles: the variables of complete and add-code hold
 * plain codes, and the default would keep them in memory for five minutes.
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
      if (isOrderConflict(error)) toast.warning(t(conflictMessage));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: giftCardKeys.order(orderId) });
      queryClient.invalidateQueries({ queryKey: giftCardKeys.queueAll });
    },
  });
};

export const useClaimOrder = (orderId?: string) =>
  useOrderMutation(
    orderId,
    ({ id, version }: { id: string; version: number }) => claimOrder(id, version),
    'gift-card.claim-lost'
  );

export const useReleaseOrder = (orderId: string) =>
  useOrderMutation(orderId, (version: number) => releaseOrder(orderId, version));

export const useRejectOrder = (orderId: string) =>
  useOrderMutation(orderId, ({ version, reason }: { version: number; reason: string }) =>
    rejectOrder(orderId, version, reason)
  );

export const useCompleteOrder = (orderId: string) =>
  useOrderMutation(orderId, (input: CompleteOrderInput) => completeOrder(orderId, input));

export const useVoidCode = (orderId: string) =>
  useOrderMutation(
    orderId,
    ({ codeId, version, reason }: { codeId: string; version: number; reason: string }) =>
      voidCode(codeId, version, reason)
  );

export const useAddCode = (orderId: string) =>
  useOrderMutation(orderId, ({ version, code }: { version: number; code: CodeInput }) =>
    addCode(orderId, version, code)
  );
