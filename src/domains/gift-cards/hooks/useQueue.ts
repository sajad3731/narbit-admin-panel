import type { CardServiceSearchCardServiceQueueParams } from '@/api/generated/api';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { cardServiceSearchCardServiceQueue } from '@/api/generated/api';

import { QUEUE_POLL_MS } from '../constants';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

/**
 * Polls while the tab is visible: react-query pauses `refetchInterval` for a hidden
 * document by default and refetches on focus, so a returning operator is up to date.
 */
export const useQueue = (params: CardServiceSearchCardServiceQueueParams) =>
  useQuery({
    queryKey: giftCardKeys.queue(params),
    queryFn: ({ signal }) => cardServiceSearchCardServiceQueue(params, signal),
    placeholderData: keepPreviousData,
    refetchInterval: QUEUE_POLL_MS,
    refetchIntervalInBackground: false,
    staleTime: 0,
  });

// ----------------------------------------------------------------------

/** One user's gift card orders, for the user page. No polling: support reads history. */
export const useUserGiftCardOrders = (
  userId: string | undefined,
  params: CardServiceSearchCardServiceQueueParams
) => {
  // The generated params predate `user_uuids`, hence the cast.
  const userParams = { ...params, user_uuids: [userId] } as CardServiceSearchCardServiceQueueParams;

  return useQuery({
    queryKey: giftCardKeys.queue(userParams),
    queryFn: ({ signal }) => cardServiceSearchCardServiceQueue(userParams, signal),
    enabled: Boolean(userId),
    placeholderData: keepPreviousData,
  });
};
