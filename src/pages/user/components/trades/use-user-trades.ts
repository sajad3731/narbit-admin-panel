import type { TradeSideType } from '@/api/generated/api';
import type { MappedSearchOtcTradesInput } from '@/domains/otc/mappers/search-otc-trades.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { useUserOtcTrades } from '@/domains/otc/hooks/useUserOtcTrades';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

const FILTER_FIELDS = [
  'side',
  'status',
  'strategy',
  'receivedCurrency',
  'paidCurrency',
  'from',
  'to',
] as const;

/**
 * Owns the trades toolbar state: the filter form, the tab (trade side), and the
 * search query feeding the table. The page component only renders.
 */
export const useUserTrades = (id?: string) => {
  const { t } = useTranslate('common');

  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchOtcTradesInput, FormValues>({
    control: methods.control,
    filterFields: [...FILTER_FIELDS],
    table,
  });

  // A narrowed result set can leave the table on a page that no longer exists,
  // so every filter change starts over from the first page.
  const filtersKey = JSON.stringify(
    FILTER_FIELDS.map((field) => (params as Record<string, unknown>)[field])
  );
  useEffect(() => {
    table.onResetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey]);

  const { data, isFetching } = useUserOtcTrades({ id, ...params });

  /**
   * Tabs and currency filters are coupled: which currency is paid and which is
   * received flips with the side, so a pick made on one tab is meaningless on
   * the next one and is dropped.
   */
  const onChangeSide = (side: TradeSideType | null) => {
    methods.setValue('side', side);
    methods.setValue('paidCurrency', null);
    methods.setValue('receivedCurrency', null);
  };

  return {
    methods,
    table,
    isFetching,
    rows: data?.rows ?? [],
    total: data?.total ?? 0,
    onChangeSide,
  };
};
