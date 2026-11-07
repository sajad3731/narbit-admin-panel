import type { SearchQueueParams } from '../api/types';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { searchQueue } from '../api/endpoints';
import { QUEUE_POLL_MS } from '../constants';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

/**
 * Polls while the tab is visible: react-query pauses `refetchInterval` for a hidden
 * document by default and refetches on focus, so a returning operator is up to date.
 */
export const useQueue = (params: SearchQueueParams) =>
  useQuery({
    queryKey: giftCardKeys.queue(params),
    queryFn: ({ signal }) => searchQueue(params, signal),
    placeholderData: keepPreviousData,
    refetchInterval: QUEUE_POLL_MS,
    refetchIntervalInBackground: false,
    staleTime: 0,
  });
