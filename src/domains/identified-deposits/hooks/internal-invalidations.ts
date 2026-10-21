import type { QueryClient } from '@tanstack/react-query';

/**
 * Assigning credits a user's account with a fiat deposit, and refunding sends
 * the money back out — either way the row leaves the unassigned list, and the
 * deposits and balances the rest of the app shows are stale.
 */
export const invalidateAfterIdentifiedDepositChange = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['identified-deposits'] });
  queryClient.invalidateQueries({ queryKey: ['deposits'] });
  queryClient.invalidateQueries({ queryKey: ['users', 'accounts'] });
};
