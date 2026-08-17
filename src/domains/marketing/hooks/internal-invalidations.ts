import type { QueryClient } from '@tanstack/react-query';

export const invalidateAfterCampaignChange = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['gift-code-campaigns'] });
  queryClient.invalidateQueries({ queryKey: ['gift-code-campaign'] });
  queryClient.invalidateQueries({ queryKey: ['gift-codes'] });
};
