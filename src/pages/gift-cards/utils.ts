import type { CardServiceUserOutputDTOV1 } from '@/api/generated/api';
import type { UseTableReturn } from '@/components/table';
import type { SearchConfig } from '@/utils/search';

import { SortOrderType } from '@/api/generated/api';
import { paths } from '@/routes/paths';
import { toJalali } from '@/utils/date';
import { fNumber } from '@/utils/number';
import { tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------

/** Free text goes to the single `name` param, unlike the typed user searches. */
export const nameSearch: SearchConfig<'name'> = {
  fields: [{ apiKey: 'name', regex: /[\s\S]*/ }],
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
}: T) => ({
  ...filters,
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_field: orderBy,
  sort_order: order === 'desc' ? SortOrderType.DESCENDING : SortOrderType.ASCENDING,
});

const HAS_TIMEZONE = /(z|[+-]\d{2}(:?\d{2})?)$/i;

/**
 * Card-service timestamps come back as naive UTC (`2026-11-07T02:48:22`), which dayjs
 * would read as local time and show 3:30 early in Tehran.
 */
const asUtc = (value: string) => (HAS_TIMEZONE.test(value) ? value : `${value}Z`);

export const fDateTime = (value: string | null | undefined, format = 'YYYY/MM/DD HH:mm') => {
  if (!value) return '-';
  return toJalali(asUtc(value), format) ?? '-';
};

/** Epoch milliseconds of a card-service timestamp, read as UTC like `fDateTime`. */
export const toEpoch = (value: string) => new Date(asUtc(value)).getTime();

export const fUsdt = (value: string | null | undefined) =>
  value === null || value === undefined ? '-' : `${fNumber(value)} USDT`;

/** Many users have no name on record; the phone keeps the row identifiable and linked. */
export const displayPhone = (user?: CardServiceUserOutputDTOV1 | null) =>
  user && !user.first_name && !user.last_name ? user.phone_number : undefined;

export const orderPath = (id: string) => paths.giftCards.order.replace(':id', id);
