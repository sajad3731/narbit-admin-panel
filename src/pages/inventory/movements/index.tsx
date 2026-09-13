import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedInventoryMovement } from '@/domains/inventory/mappers/search-inventory-movements.mapper';

import dayjs from 'dayjs';
import { Download } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Table, Paper, TableBody, Typography, Button } from '@mui/material';

import { toApiDateTime, toDate as parseDate } from '@/utils/date';
import { cleanEmptyParams } from '@/utils/params';

import _axios from '@/api/client/axios';
import { useTranslate } from '@/locales';
import { AccessForbidden } from '@/pages/error/403';
import { useSearchInventoryConfigs } from '@/domains/inventory/hooks/useSearchInventoryConfigs';
import { useSearchInventoryMovements } from '@/domains/inventory/hooks/useSearchInventoryMovements';

import { Scrollbar } from '@/components/scrollbar';
import { Form } from '@/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from '@/components/table';

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { MovementsTableRow } from './components/table-row';
import { MovementDetailsModal } from './components/movement-details-modal';
import { MovementsSearchForm } from './components/search-form';
import {
  movementsFiltersSchema,
  type MovementsFiltersValues,
  buildDefaultMovementsFilters,
} from './schema';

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
    // A hand-edited or stale URL can carry a date that doesn't parse; fall back to
    // the default range rather than seeding the form with an Invalid Date.
    from: parseDate(fromParam) ?? defaults.from,
    to: parseDate(toParam) ?? defaults.to,
  };
};

const InventoryMovementsPage: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  // Gated on this page's own endpoint, not on holding any OTC role: the
  // domain composite let a role that cannot call this endpoint open the page
  // and meet a 403 from the API instead of the forbidden screen.
  const canRead = can(PERM.otcSearchOtcProviderInventoryMovements);
  const table = useTable({ defaultRowsPerPage: 25 });
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<MappedInventoryMovement | null>(null);
  const [csvDownloading, setCsvDownloading] = useState(false);

  const methods = useForm<MovementsFiltersValues>({
    resolver: zodResolver(movementsFiltersSchema(t)),
    defaultValues: buildInitialFromSearchParams(searchParams),
    mode: 'onBlur',
  });

  const providerName = useWatch({ control: methods.control, name: 'providerName' });
  const currencyType = useWatch({ control: methods.control, name: 'currencyType' });
  const movementType = useWatch({ control: methods.control, name: 'movementType' });
  const referenceUuid = useWatch({ control: methods.control, name: 'referenceUuid' });
  const fromDate = useWatch({ control: methods.control, name: 'from' });
  const toDate = useWatch({ control: methods.control, name: 'to' });

  const debouncedReference = useDebounce(referenceUuid as string, 500);

  useResetPageOnChange(table, [
    providerName,
    currencyType,
    movementType,
    debouncedReference,
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (providerName) next.set('providerName', providerName);
    if (currencyType) next.set('currencyType', currencyType);
    if (movementType) next.set('movementType', movementType);
    if (debouncedReference) next.set('referenceUuid', debouncedReference);
    if (fromDate) next.set('from', toApiDateTime(fromDate) ?? '');
    if (toDate) next.set('to', toApiDateTime(toDate) ?? '');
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
        // The pickers only offer whole days, so the range runs from midnight of
        // the first day to the last moment of the last.
        from: toApiDateTime(fromDate, 'start'),
        to: toApiDateTime(toDate, 'end'),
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
        date_from: toApiDateTime(fromDate, 'start') ?? undefined,
        date_to: toApiDateTime(toDate, 'end') ?? undefined,
      });
      const res = await _axios.get('/api/v1/admin/otc/provider-inventory-movements.csv', {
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

  if (!canRead) {
    return <AccessForbidden />;
  }

  return (
    <Paper>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          pt: 2,
        }}
      >
        <Typography variant="h5">{t('inventory.movements-title')}</Typography>
        <Can perm={PERM.otcExportInventoryMovementsCsv}>
          <Button
            variant="contained"
            startIcon={<Download size={16} />}
            loading={csvDownloading}
            onClick={handleExport}
          >
            {t('inventory.export-csv')}
          </Button>
        </Can>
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
                  <MovementsTableRow key={row.id} row={row} onRowAction={() => setSelected(row)} />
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
      <MovementDetailsModal
        open={!!selected}
        movement={selected}
        onClose={() => setSelected(null)}
      />
    </Paper>
  );
};

export default InventoryMovementsPage;
