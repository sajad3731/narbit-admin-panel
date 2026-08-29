import { useMarketingSearchCampaigns } from '@/api/generated/api';

import {
  mapCampaign,
  mapSearchCampaignsInput,
  type MappedSearchCampaignsInput,
} from '../mappers/search-campaigns.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingSearchCampaigns>;

/**
 * Every campaign shell, gift-code ones included — pass `campaign_types` to ask
 * for one kind, the way the referral list does.
 */
export const useSearchCampaigns = (
  params?: MappedSearchCampaignsInput,
  options?: OriginalQueryOptions[1]
) =>
  useMarketingSearchCampaigns(params ? mapSearchCampaignsInput(params) : undefined, {
    query: {
      queryKey: ['campaigns', params],
      ...options?.query,
      select: ({ items, ...rest }) => ({
        ...rest,
        rows: items?.map(mapCampaign) ?? [],
      }),
    },
  });
