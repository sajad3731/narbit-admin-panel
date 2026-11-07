import type {
  CardServiceReportGiftCardMarginsParams,
  CardServiceReportGiftCardOrdersPerDayParams,
} from '@/api/generated/api';

import { useQuery } from '@tanstack/react-query';

import {
  cardServiceReportGiftCardMargins,
  cardServiceReportGiftCardOrdersPerDay,
  cardServiceReportGiftCardQueueAge,
} from '@/api/generated/api';

import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useOrdersPerDay = (params: CardServiceReportGiftCardOrdersPerDayParams) =>
  useQuery({
    queryKey: giftCardKeys.reports('orders-per-day', params),
    queryFn: ({ signal }) => cardServiceReportGiftCardOrdersPerDay(params, signal),
  });

export const useMarginReport = (params: CardServiceReportGiftCardMarginsParams) =>
  useQuery({
    queryKey: giftCardKeys.reports('margin', params),
    queryFn: ({ signal }) => cardServiceReportGiftCardMargins(params, signal),
  });

export const useQueueAge = (enabled = true) =>
  useQuery({
    queryKey: giftCardKeys.reports('queue-age'),
    queryFn: ({ signal }) => cardServiceReportGiftCardQueueAge(signal),
    enabled,
    staleTime: 0,
  });
