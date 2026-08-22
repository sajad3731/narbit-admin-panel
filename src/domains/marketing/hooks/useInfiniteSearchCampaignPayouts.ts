import { useInfiniteQuery } from '@tanstack/react-query';

import { marketingSearchCampaignPayouts } from '@/api/generated/api';

import { mapCampaignPayout } from '../mappers/search-campaign-payouts.mapper';

/**
 * The payout list is paged on the backend but scrolled as one list on ours, so
 * the pages are fetched as the admin reaches the end of the previous one and
 * flattened into a single `rows` array.
 */
const PAGE_SIZE = 20;

export const useInfiniteSearchCampaignPayouts = (campaignId?: string) =>
  useInfiniteQuery({
    queryKey: ['campaign-payouts', 'infinite', campaignId],
    queryFn: ({ pageParam, signal }) =>
      marketingSearchCampaignPayouts(
        campaignId || '',
        { page: pageParam, page_size: PAGE_SIZE },
        signal
      ),
    initialPageParam: 1,
    // The endpoint answers with a total, not a cursor: another page exists for
    // as long as fewer rows than that total have arrived. A page that comes back
    // empty ends the list whatever the total says — the two disagree whenever a
    // payout lands or is removed mid-scroll, and trusting the total alone would
    // keep asking for pages that will never arrive.
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.items?.length) return undefined;

      const loaded = allPages.reduce((count, page) => count + (page.items?.length ?? 0), 0);

      return loaded < lastPage.total_count ? allPages.length + 1 : undefined;
    },
    enabled: Boolean(campaignId),
    select: ({ pages }) => ({
      rows: pages.flatMap(({ items }) => items?.map(mapCampaignPayout) ?? []),
      total_count: pages[0]?.total_count ?? 0,
    }),
  });
