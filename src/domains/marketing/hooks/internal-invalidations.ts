import type { QueryClient } from '@tanstack/react-query';

export const invalidateAfterCampaignChange = (queryClient: QueryClient) => {
  // The campaign search returns every shell, gift-code campaigns included, so a
  // change to either kind dates that list.
  queryClient.invalidateQueries({ queryKey: ['campaigns'] });
  queryClient.invalidateQueries({ queryKey: ['campaign'] });
  queryClient.invalidateQueries({ queryKey: ['gift-code-campaigns'] });
  queryClient.invalidateQueries({ queryKey: ['gift-code-campaign'] });
  queryClient.invalidateQueries({ queryKey: ['gift-codes'] });
};

/**
 * A transfer credits the recipients' accounts, so the balances the rest of the
 * app shows are stale the moment one goes through.
 */
export const invalidateAfterManualTransferChange = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['manual-transfers'] });
  // The recipients' ledger accounts and the internal transfers that moved the
  // money are both a page away, and both are now out of date.
  queryClient.invalidateQueries({ queryKey: ['users', 'accounts'] });
  queryClient.invalidateQueries({ queryKey: ['internal-transfers'] });
};
