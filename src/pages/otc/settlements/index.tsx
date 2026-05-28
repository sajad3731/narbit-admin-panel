import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type { OTCTradeOutputDTOV1 } from 'src/api/generated/api';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';
import type { MappedUserOtcTradesInput } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import dayjs from 'dayjs';
import { useQueries } from '@tanstack/react-query';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, LoaderCircle } from 'lucide-react';

import { LoadingButton } from '@mui/lab';
import {
  Box,
  Stack,
  Table,
  Paper,
  Switch,
  TableRow,
  TableBody,
  TableCell,
  Typography,
  IconButton,
  FormControlLabel,
} from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';
import { TradeStatusChipMapper } from 'src/constants/chips';
import { otcMismatchTextColor } from 'src/domains/otc/utils';
import { useSearchOtcTrades } from 'src/domains/otc/hooks/useSearchOtcTrades';
import { mapOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';
import { getGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryOptions } from 'src/api/generated/api';

import { Scrollbar } from 'src/components/scrollbar';
import { TChip } from 'src/components/translated-chip';
import { CopyableText } from 'src/components/copyable-text';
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

import { SettlementsSearchForm } from './components/search-form';
import { KpiCards, sumByCurrency, type SettlementsKpi } from './components/kpi-cards';
import { TradeDetailsModal } from '../../user/components/trades/components/trade-modal';
import {
  settlementsFiltersSchema,
  type SettlementsFiltersValues,
  buildDefaultSettlementsFilters,
} from './schema';
import {
  SideChip,
  fmtAmount,
  UuidShort,
  marketLabel,
  StrategyChip,
} from '../../user/components/trades/components/detail/detail-shared';

// ----------------------------------------------------------------------

const toIso = (val: string | Date | null): string | null => {
  if (!val) return null;
  const day = dayjs(val);
  return day.isValid() ? day.toISOString() : null;
};

const Spinner: FC = () => (
  <Box
    sx={{
      display: 'inline-flex',
      animation: 'otc-spin 1s linear infinite',
      '@keyframes otc-spin': { to: { transform: 'rotate(360deg)' } },
    }}
  >
    <LoaderCircle size={14} />
  </Box>
);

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

  const params: MappedUserOtcTradesInput = useMemo(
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

  const renderSettlementCell = (uuid: string, kind: 'mismatch' | 'net') => {
    if (!settlementsLoadEnabled) return '—';
    const query = detailByUuid.get(uuid);
    if (query?.isLoading) return <Spinner />;
    const detail = query?.data;
    if (!detail || !detail.hasSettlement) return '—';

    if (kind === 'mismatch') {
      return (
        <Typography
          variant="body2"
          dir="ltr"
          sx={{ color: otcMismatchTextColor(detail.mismatchSignedNumber) }}
        >
          {fmtAmount(detail.settlement?.mismatchAmount, detail.mismatchCurrency)}
        </Typography>
      );
    }
    return (
      <Typography variant="body2" dir="ltr">
        {fmtAmount(detail.settlement?.netProfitAmount, detail.quoteCurrency)}
      </Typography>
    );
  };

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
                {visibleRows.map((row, index) => {
                  const isBuy = row.transactionType === 'BUY';
                  const inputCurrency = isBuy ? row.quoteCurrency : row.baseCurrency;
                  const outputCurrency = isBuy ? row.baseCurrency : row.quoteCurrency;
                  return (
                    <TableRow
                      key={row.id}
                      hover
                      sx={{ cursor: 'pointer' }}
                      onClick={() => setSelectedTradeUuid(row.id)}
                    >
                      <TableCell>{table.page * table.rowsPerPage + index + 1}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <CopyableText text={row.id}>
                          <UuidShort uuid={row.id} />
                        </CopyableText>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <CopyableText text={row.userUuid}>
                          <UuidShort uuid={row.userUuid} />
                        </CopyableText>
                      </TableCell>
                      <TableCell>
                        {marketLabel(
                          row.baseCurrency,
                          row.quoteCurrency,
                          row.baseCurrencyMeta,
                          row.quoteCurrencyMeta
                        )}
                      </TableCell>
                      <TableCell>
                        <SideChip side={row.transactionType} />
                      </TableCell>
                      <TableCell>
                        <StrategyChip strategy={row.strategy} />
                      </TableCell>
                      <TableCell>
                        <TChip size="small" {...TradeStatusChipMapper[row.status]} />
                      </TableCell>
                      <TableCell align="right" dir="ltr">
                        {fmtAmount(row.inputAmount, inputCurrency)}
                      </TableCell>
                      <TableCell align="right" dir="ltr">
                        {fmtAmount(row.expectedOutputAmount, outputCurrency)}
                      </TableCell>
                      <TableCell align="right" dir="ltr">
                        {fmtAmount(row.outputAmount, outputCurrency)}
                      </TableCell>
                      <TableCell align="right">
                        {renderSettlementCell(row.id, 'mismatch')}
                      </TableCell>
                      <TableCell align="right">{renderSettlementCell(row.id, 'net')}</TableCell>
                      <TableCell dir="ltr">{toJalali(row.date, 'YYYY/MM/DD HH:mm')}</TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <ChevronLeft size={18} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
