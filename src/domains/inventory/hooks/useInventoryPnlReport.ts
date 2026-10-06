import type { MappedInventoryPnlReportInput } from '../mappers/inventory-pnl-report.mapper';

import { useOtcGetInventoryPnlReport } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapInventoryPnlReport,
  mapInventoryPnlReportInput,
} from '../mappers/inventory-pnl-report.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryPnlReport>;

/**
 * Matched price P&L per provider and currency over a period. It needs both ends, so
 * the query stays off until they are picked.
 */
export const useInventoryPnlReport = (
  params: MappedInventoryPnlReportInput,
  options?: OriginalQueryOptions[1]
) => {
  const { data: currencies } = useCurrencies();
  const input = mapInventoryPnlReportInput(params);

  return useOtcGetInventoryPnlReport(input, {
    query: {
      queryKey: ['inventory-pnl-report', params],
      enabled: Boolean(input.period_from && input.period_to),
      ...options?.query,
      select: (data) => mapInventoryPnlReport(data, currencies?.metaByCode),
    },
  });
};
