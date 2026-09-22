import { useOtcGetInventoryDashboard } from '@/api/generated/api';

import {
  mapInventoryDashboard,
  mapInventoryDashboardInput,
  type MappedInventoryDashboardInput,
} from '../mappers/inventory-dashboard.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryDashboard>;

export const useInventoryDashboard = (
  params?: MappedInventoryDashboardInput,
  options?: OriginalQueryOptions[1]
) =>
  useOtcGetInventoryDashboard(params ? mapInventoryDashboardInput(params) : undefined, {
    query: {
      queryKey: ['inventory-dashboard', params],
      ...options?.query,
      select: mapInventoryDashboard,
    },
  });
