import type { CurrencyMeta, CurrencyType } from '@/api/generated/api';

import { useInfiniteQuery } from '@tanstack/react-query';

import { marketingSearchManualTransferRecipients } from '@/api/generated/api';

import { addPhoneCountryPrefix } from '@/utils/number';

import { mapManualTransferRecipient } from '../mappers/manual-transfer.mapper';

// ----------------------------------------------------------------------------- //

/**
 * One transfer can pay thousands of accounts, and the details dialog shows them
 * as a plain list rather than a table — so the pages are fetched as the admin
 * scrolls, and flattened into one `rows` array.
 */
const PAGE_SIZE = 20;

/**
 * The endpoint's one text filter is an ILIKE over the recipient's name and phone
 * number, and it matches against the stored `+98…` form. A number typed the
 * local way (`09…`) is put into that form; any other digit run is a fragment
 * from the middle of a number and is searched for as it is.
 */
const toRecipientsSearch = (search?: string | null) =>
  search && /^0\d*$/.test(search) ? addPhoneCountryPrefix(search) : search || undefined;

/**
 * The recipients of one transfer. Every one of them was paid the same amount, in
 * the transfer's currency, so that currency — its code and meta — is passed in
 * from the transfer rather than read off rows that do not carry it. The list
 * waits for the code: without it the amounts would be read as rial, and a
 * crypto transfer's decimals would be cut away.
 */
export const useInfiniteSearchManualTransferRecipients = (
  manualTransferId?: string | null,
  search?: string | null,
  currencyType?: CurrencyType | null,
  currencyMeta?: CurrencyMeta | null
) =>
  useInfiniteQuery({
    // The search is part of the key: a new search is a new list, so it starts
    // again at page one rather than appending to what is on screen.
    queryKey: ['manual-transfer-recipients', 'infinite', manualTransferId, search],
    queryFn: ({ pageParam, signal }) =>
      marketingSearchManualTransferRecipients(
        manualTransferId || '',
        { search: toRecipientsSearch(search), page: pageParam, page_size: PAGE_SIZE },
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
    enabled: Boolean(manualTransferId && currencyType),
    select: ({ pages }) => ({
      rows: pages.flatMap(
        ({ items }) =>
          items?.map((item) =>
            mapManualTransferRecipient(item, currencyType as CurrencyType, currencyMeta)
          ) ?? []
      ),
      total_count: pages[0]?.total_count ?? 0,
    }),
  });
