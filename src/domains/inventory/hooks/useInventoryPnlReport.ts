import { useOtcGetInventoryPnlReport } from '@/api/generated/api';

import {
  mapInventoryPnl,
  mapInventoryPnlInput,
  type MappedInventoryPnlInput,
} from '../mappers/inventory-pnl-report.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryPnlReport>;

export const useInventoryPnlReport = (
  params: MappedInventoryPnlInput,
  options?: OriginalQueryOptions[1]
) =>
  useOtcGetInventoryPnlReport(mapInventoryPnlInput(params), {
    query: {
      queryKey: ['inventory-pnl-report', params],
      ...options?.query,
      enabled: Boolean(params.from && params.to) && options?.query?.enabled !== false,
      select: mapInventoryPnl,
    },
  });
