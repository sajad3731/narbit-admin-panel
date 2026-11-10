import type {
  CardServiceReportGiftCardMarginsParams,
  CardServiceReportGiftCardOrdersPerDayParams,
} from '@/api/generated/api';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import {
  cardServiceReportGiftCardMargins,
  cardServiceReportGiftCardOrdersPerDay,
  cardServiceReportGiftCardQueueAge,
} from '@/api/generated/api';

import { QUEUE_POLL_MS } from '../constants';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useOrdersPerDay = (params: CardServiceReportGiftCardOrdersPerDayParams) =>
  useQuery({
    queryKey: giftCardKeys.reports('orders-per-day', params),
    queryFn: ({ signal }) => cardServiceReportGiftCardOrdersPerDay(params, signal),
    // A new period keeps the old figures on screen, dimmed, instead of a blank card.
    placeholderData: keepPreviousData,
  });

export const useMarginReport = (params: CardServiceReportGiftCardMarginsParams, enabled = true) =>
  useQuery({
    queryKey: giftCardKeys.reports('margin', params),
    queryFn: ({ signal }) => cardServiceReportGiftCardMargins(params, signal),
    enabled,
    placeholderData: keepPreviousData,
  });

export const useQueueAge = (enabled = true) =>
  useQuery({
    queryKey: giftCardKeys.reports('queue-age'),
    queryFn: ({ signal }) => cardServiceReportGiftCardQueueAge(signal),
    enabled,
    staleTime: 0,
    // The live part of the reports, and the queue's SLA figures: kept as fresh as the queue.
    refetchInterval: QUEUE_POLL_MS,
    refetchIntervalInBackground: false,
  });
