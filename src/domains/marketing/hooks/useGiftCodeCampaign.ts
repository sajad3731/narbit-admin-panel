import { useMarketingGetGiftCodeCampaign } from '@/api/generated/api';

import { mapGiftCodeCampaignDetail } from '../mappers/gift-code-campaign-detail.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingGetGiftCodeCampaign>;

export const useGiftCodeCampaign = (campaignId?: string, options?: OriginalQueryOptions[1]) =>
  useMarketingGetGiftCodeCampaign(campaignId || '', {
    query: {
      queryKey: ['gift-code-campaign', campaignId],
      ...options?.query,
      select: mapGiftCodeCampaignDetail,
      enabled: Boolean(campaignId),
    },
  });
