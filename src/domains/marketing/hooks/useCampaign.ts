import { useMarketingGetCampaign } from '@/api/generated/api';

import { mapCampaignDetail } from '../mappers/campaign-detail.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingGetCampaign>;

export const useCampaign = (campaignId?: string, options?: OriginalQueryOptions[1]) =>
  useMarketingGetCampaign(campaignId || '', {
    query: {
      queryKey: ['campaign', campaignId],
      ...options?.query,
      select: mapCampaignDetail,
      enabled: Boolean(campaignId),
    },
  });
