import type { QueryClient } from '@tanstack/react-query';

import {
  getGetInventoryAlertsApiV1AdminOtcInventoryAlertsGetQueryKey,
  getGetInventoryDashboardApiV1AdminOtcInventoryDashboardGetQueryKey,
  getGetOtcProviderInventoryBalanceApiV1AdminOtcProviderInventoryBalanceGetQueryKey,
  getSearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGetQueryKey,
} from 'src/api/generated/api';

export const invalidateAfterMovement = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({
    queryKey: getGetInventoryDashboardApiV1AdminOtcInventoryDashboardGetQueryKey(),
  });
  queryClient.invalidateQueries({
    queryKey:
      getSearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGetQueryKey(),
  });
  queryClient.invalidateQueries({
    queryKey: getGetInventoryAlertsApiV1AdminOtcInventoryAlertsGetQueryKey(),
  });
  queryClient.invalidateQueries({
    queryKey: getGetOtcProviderInventoryBalanceApiV1AdminOtcProviderInventoryBalanceGetQueryKey(),
  });
};
