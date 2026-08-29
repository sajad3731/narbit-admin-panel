import { useMarketingSearchUserGiftCodePayouts } from '@/api/generated/api';

import {
  mapSearchUserGiftCodePayoutsInput,
  mapUserGiftCodePayout,
  type MappedSearchUserGiftCodePayoutsInput,
} from '../mappers/search-user-gift-code-payouts.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingSearchUserGiftCodePayouts>;

/** The gift-code payouts of one user — the beneficiary's side of a campaign. */
export const useSearchUserGiftCodePayouts = (
  userId?: string,
  params?: MappedSearchUserGiftCodePayoutsInput,
  options?: OriginalQueryOptions[2]
) =>
  useMarketingSearchUserGiftCodePayouts(
    userId || '',
    params ? mapSearchUserGiftCodePayoutsInput(params) : undefined,
    {
      query: {
        queryKey: ['user-gift-code-payouts', userId, params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapUserGiftCodePayout) ?? [],
        }),
        enabled: Boolean(userId),
      },
    }
  );
