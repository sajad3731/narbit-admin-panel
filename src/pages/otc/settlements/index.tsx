import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type { OTCTradeOutputDTOV1 } from 'src/api/generated/api';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';
import type { MappedSearchOtcTradesInput } from 'src/domains/otc/mappers/search-otc-trades.mapper';

import dayjs from 'dayjs';
import { useQueries } from '@tanstack/react-query';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { LoadingButton } from '@mui/lab';
import {
  Stack,
  Table,
  Paper,
  Switch,
  TableBody,
  Typography,
  FormControlLabel,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/params';

import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';
import { useSearchOtcTrades } from 'src/domains/otc/hooks/useSearchOtcTrades';
import { mapOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';
import { getGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryOptions } from 'src/api/generated/api';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { hasOtcRead } from 'src/auth/roles';
import { useRoles } from 'src/auth/context/use-roles';

import { SettlementsTableRow } from './components/table-row';
import { SettlementsSearchForm } from './components/search-form';
import { KpiCards, sumByCurrency, type SettlementsKpi } from './components/kpi-cards';
import { TradeDetailsModal } from '../../user/components/trades/components/trade-modal';
import {
  settlementsFiltersSchema,
  type SettlementsFiltersValues,
  buildDefaultSettlementsFilters,
} from './schema';

// ----------------------------------------------------------------------

const toIso = (val: string | Date | null): string | null => {
  if (!val) return null;
  const day = dayjs(val);
  return day.isValid() ? day.toISOString() : null;
};

// ----------------------------------------------------------------------

const OtcSettlementsPage: FC = () => {
  const { t } = useTranslate('common');
  const { roles } = useRoles();
  const canRead = hasOtcRead(roles);
  const table = useTable({ defaultRowsPerPage: 25 });

  const [selectedTradeUuid, setSelectedTradeUuid] = useState<string | null>(null);
  const [onlyMismatches, setOnlyMismatches] = useState(false);
  const [settlementsLoadEnabled, setSettlementsLoadEnabled] = useState(false);

  const methods = useForm<SettlementsFiltersValues>({
    resolver: zodResolver(settlementsFiltersSchema as any),
    defaultValues: buildDefaultSettlementsFilters(),
    mode: 'onBlur',
  });

  const sideType = useWatch({ control: methods.control, name: 'sideType' });
  const strategyType = useWatch({ control: methods.control, name: 'strategyType' });
  const statusTypes = useWatch({ control: methods.control, name: 'statusTypes' }) ?? [];
  const isParent = useWatch({ control: methods.control, name: 'isParent' });
  const userUuid = useWatch({ control: methods.control, name: 'userUuid' });
  const baseCurrency = useWatch({ control: methods.control, name: 'baseCurrency' });
  const quoteCurrency = useWatch({ control: methods.control, name: 'quoteCurrency' });
  const fromDate = useWatch({ control: methods.control, name: 'from' });
  const toDate = useWatch({ control: methods.control, name: 'to' });

  const debouncedUserUuid = useDebounce(userUuid, 500);

  // Backend takes a single status value. Send it server-side when exactly one is
  // selected (keeps pagination correct); otherwise filter the page client-side.
  const serverStatus = statusTypes.length === 1 ? statusTypes[0] : null;
  const statusKey = statusTypes.join(',');

  const params: MappedSearchOtcTradesInput = useMemo(
    () =>
      cleanEmptyParams({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        id: debouncedUserUuid || null,
        side: sideType || null,
        strategy: strategyType || null,
        status: serverStatus,
        isParent,
        baseCurrency: baseCurrency || null,
        quoteCurrency: quoteCurrency || null,
        from: toIso(fromDate),
        to: toIso(toDate),
      }),
    [
      table.page,
      table.rowsPerPage,
      debouncedUserUuid,
      sideType,
      strategyType,
      serverStatus,
      isParent,
      baseCurrency,
      quoteCurrency,
      fromDate,
      toDate,
    ]
  );

  const { data, isFetching } = useSearchOtcTrades(params);
  const rows = useMemo(() => data?.rows ?? [], [data]);

  // Reset lazy-loaded settlements whenever the visible page changes.
  const pageSignature = rows.map((row) => row.id).join(',');
  useEffect(() => {
    setSettlementsLoadEnabled(false);
  }, [pageSignature]);

  const detailQueries = useQueries({
    queries: rows.map((row) =>
      getGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryOptions<MappedOtcTradeDetail>(row.id, {
        query: {
          // Same key as useOtcTradeDetail so opening a row's trade modal reuses
          // the detail already fetched here instead of refetching.
          queryKey: ['otc-trades', 'trade', row.id],
          enabled: settlementsLoadEnabled,
          staleTime: 5 * 60_000,
          select: (detail: OTCTradeOutputDTOV1) => mapOtcTradeDetail(detail),
        },
      })
    ),
  });

  const detailByUuid = new Map<string, (typeof detailQueries)[number]>();
  rows.forEach((row, index) => detailByUuid.set(row.id, detailQueries[index]));

  const settlementsLoading = settlementsLoadEnabled && detailQueries.some((q) => q.isLoading);
  const settlementsLoaded = settlementsLoadEnabled && rows.length > 0 && !settlementsLoading;
  const applyMismatchFilter = onlyMismatches && settlementsLoaded;

  const visibleRows = rows.filter((row) => {
    if (statusTypes.length >= 2 && !statusTypes.includes(row.status)) return false;
    if (applyMismatchFilter) {
      const detail = detailByUuid.get(row.id)?.data;
      if (!detail || !detail.hasSettlement || detail.mismatchSignedNumber === 0) return false;
    }
    return true;
  });

  const kpi: SettlementsKpi | null = useMemo(() => {
    if (!settlementsLoaded) return null;
    const details = visibleRows
      .map((row) => detailByUuid.get(row.id)?.data)
      .filter((detail): detail is MappedOtcTradeDetail => !!detail);

    return {
      tradesOnPage: details.length,
      mismatchCount: details.filter((d) => d.hasSettlement && d.mismatchSignedNumber !== 0).length,
      positiveMismatch: sumByCurrency(
        details
          .filter((d) => d.hasSettlement && d.mismatchSignedNumber > 0)
          .map((d) => ({ currency: d.mismatchCurrency, amount: d.mismatchSignedNumber }))
      ),
      negativeMismatch: sumByCurrency(
        details
          .filter((d) => d.hasSettlement && d.mismatchSignedNumber < 0)
          .map((d) => ({ currency: d.mismatchCurrency, amount: Math.abs(d.mismatchSignedNumber) }))
      ),
      netProfit: sumByCurrency(
        details
          .filter((d) => d.hasSettlement)
          .map((d) => ({
            currency: d.quoteCurrency,
            amount: Number(d.settlement?.netProfitAmount ?? 0),
          }))
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settlementsLoaded, pageSignature, applyMismatchFilter, statusKey]);

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('otc-trade-uuid') },
    { label: t('user-uuid') },
    { label: t('market') },
    { label: t('side.label') },
    { label: t('strategy') },
    { label: t('status') },
    { label: t('input-amount') },
    { label: t('expected-output') },
    { label: t('actual-output') },
    { label: t('otc-mismatch') },
    { label: t('otc-net-profit') },
    { label: t('date') },
    { label: '' },
  ];

  if (!canRead) {
    return <AccessForbidden />;
  }

  return (
    <Paper>
      <Stack px={2} pt={2}>
        <Typography variant="h5">{t('otc-settlements')}</Typography>
      </Stack>

      <Form methods={methods}>
        <SettlementsSearchForm />
      </Form>

      <Stack direction="row" alignItems="center" gap={2} px={2} py={1} flexWrap="wrap">
        <LoadingButton
          variant="contained"
          loading={settlementsLoading}
          disabled={rows.length === 0}
          onClick={() => setSettlementsLoadEnabled(true)}
        >
          {t('otc-load-settlements')}
        </LoadingButton>
        <FormControlLabel
          control={
            <Switch
              checked={onlyMismatches}
              onChange={(_, checked) => setOnlyMismatches(checked)}
            />
          }
          label={t('otc-only-mismatches')}
        />
        {onlyMismatches && !settlementsLoaded ? (
          <Typography variant="caption" color="warning.main">
            {t('otc-load-hint')}
          </Typography>
        ) : null}
      </Stack>

      {kpi ? <KpiCards kpi={kpi} /> : null}

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1400 }}>
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {visibleRows.map((row, index) => (
                  <SettlementsTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    settlementsEnabled={settlementsLoadEnabled}
                    detailQuery={detailByUuid.get(row.id)}
                    onRowAction={() => setSelectedTradeUuid(row.id)}
                  />
                ))}
                <TableNoData notFound={!visibleRows.length} />
              </>
            )}
          </TableBody>
        </Table>
      </Scrollbar>

      <TablePaginationCustom
        page={table.page}
        count={data?.total || 0}
        rowsPerPage={table.rowsPerPage}
        rowsPerPageOptions={[25, 50, 100, 200]}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />

      <TradeDetailsModal
        open={!!selectedTradeUuid}
        otcTradeUuid={selectedTradeUuid}
        onClose={() => setSelectedTradeUuid(null)}
        onOpenTrade={setSelectedTradeUuid}
      />
    </Paper>
  );
};

export default OtcSettlementsPage;
