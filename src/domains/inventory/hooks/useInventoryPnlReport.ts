import { useGetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet } from 'src/api/generated/api';

import {
  mapInventoryPnl,
  mapInventoryPnlInput,
  type MappedInventoryPnlInput,
} from '../mappers/inventory-pnl-report.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet
>;

export const useInventoryPnlReport = (
  params: MappedInventoryPnlInput,
  options?: OriginalQueryOptions[1]
) =>
  useGetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet(mapInventoryPnlInput(params), {
    query: {
      queryKey: ['inventory-pnl-report', params],
      ...options?.query,
      enabled: Boolean(params.from && params.to) && options?.query?.enabled !== false,
      select: mapInventoryPnl,
    },
  });
