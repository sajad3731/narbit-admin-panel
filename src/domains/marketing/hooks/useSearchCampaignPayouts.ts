import type { MarketingSearchCampaignPayoutsParams } from '@/api/generated/api';

import { useMarketingSearchCampaignPayouts } from '@/api/generated/api';

import {
  mapCampaignPayout,
  mapSearchCampaignPayoutsInput,
} from '../mappers/search-campaign-payouts.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingSearchCampaignPayouts>;

export const useSearchCampaignPayouts = (
  campaignId?: string,
  params?: MarketingSearchCampaignPayoutsParams,
  options?: OriginalQueryOptions[2]
) =>
  useMarketingSearchCampaignPayouts(
    campaignId || '',
    params ? mapSearchCampaignPayoutsInput(params) : undefined,
    {
      query: {
        queryKey: ['campaign-payouts', campaignId, params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapCampaignPayout) ?? [],
        }),
        enabled: Boolean(campaignId),
      },
    }
  );
