import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type { MappedInventoryMovement } from 'src/domains/inventory/mappers/search-inventory-movements.mapper';

import dayjs from 'dayjs';
import { toast } from 'sonner';
import { Copy, Download } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { LoadingButton } from '@mui/lab';
import {
  Box,
  Stack,
  Table,
  Paper,
  Tooltip,
  TableRow,
  TableBody,
  TableCell,
  Typography,
  IconButton,
} from '@mui/material';

import { fDateTime } from 'src/utils/format-time';
import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import _axios from 'src/api/client/axios';
import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';
import { inventoryDeltaColor, formatInventoryBalance } from 'src/domains/inventory/utils';
import { useSearchInventoryConfigs } from 'src/domains/inventory/hooks/useSearchInventoryConfigs';
import { useSearchInventoryMovements } from 'src/domains/inventory/hooks/useSearchInventoryMovements';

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

import { MovementDrawer } from './components/movement-drawer';
import { MovementsSearchForm } from './components/search-form';
import { MovementTypeLabel } from '../components/movement-type-label';
import {
  movementsFiltersSchema,
  type MovementsFiltersValues,
  buildDefaultMovementsFilters,
} from './schema';

const toIso = (val: string | Date | null): string | null => {
  if (!val) return null;
  const day = dayjs(val);
  return day.isValid() ? day.toISOString() : null;
};

const buildInitialFromSearchParams = (sp: URLSearchParams): MovementsFiltersValues => {
  const defaults = buildDefaultMovementsFilters();
  const fromParam = sp.get('from');
  const toParam = sp.get('to');
  return {
    providerName: sp.get('providerName') ?? defaults.providerName,
    currencyType: sp.get('currencyType') ?? defaults.currencyType,
    movementType: (sp.get('movementType') ??
      defaults.movementType) as MovementsFiltersValues['movementType'],
    referenceUuid: sp.get('referenceUuid') ?? defaults.referenceUuid,
    from: fromParam ? new Date(fromParam) : defaults.from,
    to: toParam ? new Date(toParam) : defaults.to,
  };
};

const InventoryMovementsPage: FC = () => {
  const { t } = useTranslate('common');
  const { roles } = useRoles();
  const canRead = hasOtcRead(roles);
  const table = useTable({ defaultRowsPerPage: 25 });
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<MappedInventoryMovement | null>(null);
  const [csvDownloading, setCsvDownloading] = useState(false);

  const methods = useForm<MovementsFiltersValues>({
    resolver: zodResolver(movementsFiltersSchema as any),
    defaultValues: buildInitialFromSearchParams(searchParams),
    mode: 'onBlur',
  });

  const providerName = useWatch({ control: methods.control, name: 'providerName' });
  const currencyType = useWatch({ control: methods.control, name: 'currencyType' });
  const movementType = useWatch({ control: methods.control, name: 'movementType' });
  const referenceUuid = useWatch({ control: methods.control, name: 'referenceUuid' });
  const fromDate = useWatch({ control: methods.control, name: 'from' });
  const toDate = useWatch({ control: methods.control, name: 'to' });

  const debouncedReference = useDebounce(referenceUuid, 500);

  useEffect(() => {
    const next = new URLSearchParams();
    if (providerName) next.set('providerName', providerName);
    if (currencyType) next.set('currencyType', currencyType);
    if (movementType) next.set('movementType', movementType);
    if (debouncedReference) next.set('referenceUuid', debouncedReference);
    if (fromDate) next.set('from', toIso(fromDate) ?? '');
    if (toDate) next.set('to', toIso(toDate) ?? '');
    setSearchParams(next, { replace: true });
  }, [
    providerName,
    currencyType,
    movementType,
    debouncedReference,
    fromDate,
    toDate,
    setSearchParams,
  ]);

  const queryParams = useMemo(
    () =>
      cleanEmptyParams({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        providerName: providerName || null,
        currencyType: currencyType || null,
        movementType: movementType || null,
        referenceUuid: debouncedReference || null,
        from: toIso(fromDate),
        to: toIso(toDate),
      }),
    [
      table.page,
      table.rowsPerPage,
      providerName,
      currencyType,
      movementType,
      debouncedReference,
      fromDate,
      toDate,
    ]
  );

  const { data, isFetching } = useSearchInventoryMovements(queryParams);

  const { data: configsForOptions } = useSearchInventoryConfigs({
    page: 0,
    rowsPerPage: 100,
    includeArchived: false,
  });

  const providerOptions = useMemo(
    () => Array.from(new Set((configsForOptions?.rows ?? []).map((row) => row.providerName))),
    [configsForOptions]
  );
  const currencyOptions = useMemo(
    () => Array.from(new Set((configsForOptions?.rows ?? []).map((row) => row.currencyType))),
    [configsForOptions]
  );

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('inventory.timestamp') },
    { label: t('inventory.provider') },
    { label: t('inventory.currency') },
    { label: t('inventory.movement-type') },
    { label: t('inventory.signed-amount') },
    { label: t('inventory.unit-price') },
    { label: t('inventory.reference') },
    { label: t('inventory.created-by') },
    { label: t('inventory.notes') },
  ];

  const rows = data?.rows ?? [];

  const handleExport = async () => {
    setCsvDownloading(true);
    try {
      const csvParams = cleanEmptyParams({
        provider_name: providerName || undefined,
        currency_type: currencyType || undefined,
        movement_type: movementType || undefined,
        date_from: toIso(fromDate) ?? undefined,
        date_to: toIso(toDate) ?? undefined,
      });
      const res = await _axios.get('/admin/otc/provider-inventory-movements.csv', {
        params: csvParams,
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inventory-movements-${dayjs(fromDate ?? undefined).format('YYYYMMDD')}-${dayjs(toDate ?? undefined).format('YYYYMMDD')}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // global toast handled by axios interceptor for 500/503/etc
    } finally {
      setCsvDownloading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('successfully-copied'));
    } catch {
      toast.error(t('copy-failed'));
    }
  };

  if (!canRead) {
    return <AccessForbidden />;
  }

  return (
    <Paper>
      <Stack direction="row" alignItems="center" justifyContent="space-between" px={2} pt={2}>
        <Typography variant="h5">{t('inventory.movements-title')}</Typography>
        <LoadingButton
          variant="contained"
          startIcon={<Download size={16} />}
          loading={csvDownloading}
          onClick={handleExport}
        >
          {t('inventory.export-csv')}
        </LoadingButton>
      </Stack>

      <Form methods={methods}>
        <MovementsSearchForm providerOptions={providerOptions} currencyOptions={currencyOptions} />
      </Form>

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1100 }}>
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => setSelected(row)}
                  >
                    <TableCell>
                      <Tooltip title={fDateTime(row.createdAt)} placement="top">
                        <Box component="span">{fDateTime(row.createdAt, 'YYYY/MM/DD HH:mm')}</Box>
                      </Tooltip>
                    </TableCell>
                    <TableCell>{row.providerName}</TableCell>
                    <TableCell>{row.currencyMeta?.persian_name ?? row.currencyType}</TableCell>
                    <TableCell>
                      <MovementTypeLabel movementType={row.movementType} />
                    </TableCell>
                    <TableCell align="right" sx={{ color: inventoryDeltaColor(row.signedAmount) }}>
                      {formatInventoryBalance(row.signedAmount, row.currencyMeta)}
                    </TableCell>
                    <TableCell>{row.unitPrice ?? '—'}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {row.referenceUuid ? (
                        <Stack direction="row" alignItems="center" gap={0.5}>
                          <Tooltip title={row.referenceUuid} placement="top">
                            <Typography variant="caption">
                              {row.referenceType ?? ''} · {row.referenceUuid.slice(0, 8)}…
                            </Typography>
                          </Tooltip>
                          <IconButton
                            size="small"
                            onClick={() => copyToClipboard(row.referenceUuid!)}
                          >
                            <Copy size={12} />
                          </IconButton>
                        </Stack>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      {row.createdByAdmin ??
                        (row.movementType === 'TRADE_FILL' ? t('inventory.system') : '—')}
                    </TableCell>
                    <TableCell>
                      {row.notes ? (
                        <Tooltip title={row.notes} placement="top">
                          <Box
                            component="span"
                            sx={{
                              display: 'inline-block',
                              maxWidth: 220,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              verticalAlign: 'bottom',
                            }}
                          >
                            {row.notes}
                          </Box>
                        </Tooltip>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                <TableNoData notFound={!rows.length} />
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

      <MovementDrawer movement={selected} onClose={() => setSelected(null)} />
    </Paper>
  );
};

export default InventoryMovementsPage;
