import type { ParticipatorType } from '@/api/generated/api';

import { useInfiniteQuery } from '@tanstack/react-query';

import { marketingSearchReferralCampaignPayouts } from '@/api/generated/api';

import {
  mapReferralCampaignPayout,
  toReferralCampaignPayoutsSearch,
} from '../mappers/search-referral-campaign-payouts.mapper';

// ----------------------------------------------------------------------------- //

/**
 * A campaign can have paid out to thousands of accounts, and the users dialog
 * shows them as one scrolling list — so the pages are fetched as the admin
 * reaches the end of the previous one and flattened into a single `rows` array.
 */
const PAGE_SIZE = 20;

/**
 * The users one referral campaign has paid, one leg at a time: the referees it
 * rewarded under `REFEREE`, the referrers who brought them in under `REFERRER`.
 */
export const useInfiniteSearchReferralCampaignPayouts = (
  campaignId?: string | null,
  participatorType?: ParticipatorType,
  search?: string | null
) =>
  useInfiniteQuery({
    // The leg and the search are part of the key: switching tab or typing a new
    // search is a new list, so it starts again at page one rather than appending
    // to what is on screen.
    queryKey: ['referral-campaign-payouts', 'infinite', campaignId, participatorType, search],
    queryFn: ({ pageParam, signal }) =>
      marketingSearchReferralCampaignPayouts(
        campaignId || '',
        {
          participator_types: participatorType ? [participatorType] : null,
          search: toReferralCampaignPayoutsSearch(search),
          page: pageParam,
          page_size: PAGE_SIZE,
        },
        signal
      ),
    initialPageParam: 1,
    // The endpoint answers with a total, not a cursor. A page that comes back
    // empty ends the list whatever the total says, so a total that drifted
    // mid-scroll cannot keep asking for pages that will never arrive.
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.items?.length) return undefined;

      const loaded = allPages.reduce((count, page) => count + (page.items?.length ?? 0), 0);

      return loaded < lastPage.total_count ? allPages.length + 1 : undefined;
    },
    enabled: Boolean(campaignId),
    select: ({ pages }) => ({
      rows: pages.flatMap(({ items }) => items?.map(mapReferralCampaignPayout) ?? []),
      total_count: pages[0]?.total_count ?? 0,
    }),
  });
