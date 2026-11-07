import type { UseTableReturn } from '@/components/table';
import type { SearchParams } from '@/domains/gift-cards/api/types';
import type { SearchConfig } from '@/utils/search';

import { paths } from '@/routes/paths';
import { fNumber } from '@/utils/number';
import { tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------

/** Free text goes to the single `search` param, unlike the typed user searches. */
export const freeTextSearch: SearchConfig<'search'> = {
  fields: [{ apiKey: 'search', regex: /[\s\S]*/ }],
  minCharsToDetect: 1,
};

type TableParams = Partial<Pick<UseTableReturn, 'page' | 'rowsPerPage' | 'order' | 'orderBy'>>;

/** Table state to API paging. Returns only the paging keys; the filters stay as they are. */
export const toSearchParams = <T extends TableParams>({
  page,
  rowsPerPage,
  order,
  orderBy,
  ...filters
}: T) =>
  ({
    ...filters,
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    sort_field: orderBy,
    sort_order: order === 'desc' ? 'DESC' : 'ASC',
  }) satisfies SearchParams & Record<string, unknown>;

export const fUsdt = (value: string | null | undefined) =>
  value === null || value === undefined ? '-' : `${fNumber(value)} USDT`;

export const orderPath = (id: string) => paths.giftCards.order.replace(':id', id);
