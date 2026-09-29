import type { QueryClient } from '@tanstack/react-query';

export const invalidateAfterMovement = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['inventory-dashboard'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-digest'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-rebalance-preview'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-balance-comparison'] });
  queryClient.invalidateQueries({ queryKey: ['inventory-pnl-transactions'] });
};
