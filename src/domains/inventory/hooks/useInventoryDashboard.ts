import { useGetInventoryDashboardApiV1AdminOtcInventoryDashboardGet } from 'src/api/generated/api';

import { mapInventoryDashboard } from '../mappers/inventory-dashboard.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetInventoryDashboardApiV1AdminOtcInventoryDashboardGet
>;

export const useInventoryDashboard = (options?: OriginalQueryOptions[0]) =>
  useGetInventoryDashboardApiV1AdminOtcInventoryDashboardGet({
    query: {
      queryKey: ['inventory-dashboard'],
      ...options?.query,
      select: mapInventoryDashboard,
    },
  });
