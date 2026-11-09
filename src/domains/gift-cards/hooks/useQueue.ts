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

/**
 * TODO(backoffice): the queue search has no user filter yet. This sends the one the
 * other filters' naming suggests (`gift_card_brand_uuids`); rename it here once the
 * backend adds it.
 */
export const USER_FILTER_PARAM = 'user_uuids';

/**
 * One user's gift card orders, for the user page. No polling: support reads history.
 *
 * Until the backend filters by user it ignores the unknown param and returns everyone's
 * orders, so `filtered` checks every row: `false` means the rows are not this user's
 * and must not be shown.
 */
export const useUserGiftCardOrders = (
  userId: string | undefined,
  params: CardServiceSearchCardServiceQueueParams
) => {
  const query = useQuery({
    queryKey: giftCardKeys.queue({ ...params, [USER_FILTER_PARAM]: [userId] }),
    queryFn: ({ signal }) =>
      cardServiceSearchCardServiceQueue(
        {
          ...params,
          [USER_FILTER_PARAM]: [userId],
        } as CardServiceSearchCardServiceQueueParams,
        signal
      ),
    enabled: Boolean(userId),
    placeholderData: keepPreviousData,
  });

  const items = query.data?.items ?? [];
  const filtered = items.every((item) => item.user?.user_uuid === userId);

  return { ...query, filtered };
};
