import type { QueryClient } from '@tanstack/react-query';

export const invalidateAfterMovement = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['inventory-dashboard'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-alerts'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-provider-balance'] });
};
