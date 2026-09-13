import type { QueryClient } from '@tanstack/react-query';

export const invalidateAfterMovement = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['inventory-dashboard'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-rebalance-preview'] });
};
