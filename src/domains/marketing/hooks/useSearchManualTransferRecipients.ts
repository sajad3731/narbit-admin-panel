import type { CurrencyMeta } from '@/api/generated/api';

import { useMarketingSearchManualTransferRecipients } from '@/api/generated/api';

import { tablePageCorrection } from '@/utils/table';

import { mapManualTransferRecipient } from '../mappers/manual-transfer.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingSearchManualTransferRecipients>;

export interface MappedSearchManualTransferRecipientsInput {
  /** ILIKE over the recipient's first name, last name or phone number. */
  search?: string | null;
  page?: number;
  rowsPerPage?: number;
}

/**
 * The recipients of one transfer. Every one of them was paid the same amount,
 * in the transfer's currency, so the currency's meta is passed in from the
 * transfer rather than read off rows that do not carry it.
 *
 * The endpoint knows three params and nothing else — the table hands over its
 * sort state too, and picking the three by name is what keeps it out of the
 * query string.
 */
export const useSearchManualTransferRecipients = (
  manualTransferId?: string | null,
  { search, page, rowsPerPage }: MappedSearchManualTransferRecipientsInput = {},
  currencyMeta?: CurrencyMeta | null,
  options?: OriginalQueryOptions[2]
) =>
  useMarketingSearchManualTransferRecipients(
    manualTransferId || '',
    { search, page: tablePageCorrection(page), page_size: rowsPerPage },
    {
      query: {
        queryKey: ['manual-transfer-recipients', manualTransferId, { search, page, rowsPerPage }],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map((item) => mapManualTransferRecipient(item, currencyMeta)) ?? [],
        }),
        enabled: Boolean(manualTransferId),
      },
    }
  );
