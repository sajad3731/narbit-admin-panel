import type { MarketingSearchGiftCodesParams } from '@/api/generated/api';

import { useMarketingSearchGiftCodes } from '@/api/generated/api';

import { mapGiftCode, mapSearchGiftCodesInput } from '../mappers/search-gift-codes.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingSearchGiftCodes>;

export const useSearchGiftCodes = (
  campaignId?: string,
  params?: MarketingSearchGiftCodesParams,
  options?: OriginalQueryOptions[2]
) =>
  useMarketingSearchGiftCodes(
    campaignId || '',
    params ? mapSearchGiftCodesInput(params) : undefined,
    {
      query: {
        queryKey: ['gift-codes', campaignId, params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapGiftCode) ?? [],
        }),
        enabled: Boolean(campaignId),
      },
    }
  );
