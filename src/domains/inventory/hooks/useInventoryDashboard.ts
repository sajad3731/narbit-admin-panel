import { useOtcGetInventoryDashboard } from '@/api/generated/api';

import { mapInventoryDashboard } from '../mappers/inventory-dashboard.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryDashboard>;

export const useInventoryDashboard = (options?: OriginalQueryOptions[0]) =>
  useOtcGetInventoryDashboard({
    query: {
      queryKey: ['inventory-dashboard'],
      ...options?.query,
      select: mapInventoryDashboard,
    },
  });
