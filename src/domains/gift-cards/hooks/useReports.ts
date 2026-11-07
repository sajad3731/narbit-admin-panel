import type { ReportRangeParams } from '../api/types';

import { useQuery } from '@tanstack/react-query';

import { getMarginReport, getOrdersPerDay, getQueueAge } from '../api/endpoints';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useOrdersPerDay = (params: ReportRangeParams) =>
  useQuery({
    queryKey: giftCardKeys.reports('orders-per-day', params),
    queryFn: ({ signal }) => getOrdersPerDay(params, signal),
  });

export const useMarginReport = (params: ReportRangeParams) =>
  useQuery({
    queryKey: giftCardKeys.reports('margin', params),
    queryFn: ({ signal }) => getMarginReport(params, signal),
  });

export const useQueueAge = () =>
  useQuery({
    queryKey: giftCardKeys.reports('queue-age'),
    queryFn: ({ signal }) => getQueueAge(signal),
    staleTime: 0,
  });
