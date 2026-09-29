import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';

import { useState } from 'react';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { AccessForbidden } from '@/pages/error/403';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
} from '@/components/table';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { SettlementsControls } from './components/settlements-controls';
import { Kpi } from './components/settlements-kpi';
import { SettlementsSearchForm } from './components/table/search-form';
import { SettlementsTableRow } from './components/table/table-row';
import { useOtcSettlements } from './use-otc-settlements';
import { TradeDetailsModal } from '@/pages/user/components/trades/components/modal/more-details-modal';

// ----------------------------------------------------------------------

const OtcSettlementsPage: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  // Gated on this page's own endpoint, not on holding any OTC role: the
  // domain composite let a role that cannot call this endpoint open the page
  // and meet a 403 from the API instead of the forbidden screen.
  const canRead = can(PERM.otcSearchOtcTrades);

  const [selectedTradeUuid, setSelectedTradeUuid] = useState<string | null>(null);

  const {
    methods,
    table,
    isFetching,
    rows,
    detailByUuid,
    total,
    settlementsLoadEnabled,
    settlementsLoading,
    settlementsLoaded,
    loadSettlements,
    onlyMismatches,
    setOnlyMismatches,
    kpi,
  } = useOtcSettlements();

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('otc-trade-uuid') },
    { label: t('user-uuid') },
    { label: t('market') },
    { label: t('trade-side') },
    { label: t('strategy') },
    { label: t('status') },
    { label: t('input-amount') },
    { label: t('expected-output') },
    { label: t('actual-output') },
    { label: t('otc-mismatch') },
    { label: t('otc-net-profit') },
    { label: t('date') },
  ];

  if (!canRead) {
    return <AccessForbidden />;
  }

  return (
    <Stack
      direction="column"
      sx={{
        gap: 2,
      }}
    >
      <Paper sx={{ p: 2 }}>
        <Stack
          direction="column"
          sx={{
            gap: 4,
          }}
        >
          <SettlementsControls
            loading={settlementsLoading}
            loaded={settlementsLoaded}
            disabled={rows.length === 0}
            onLoad={loadSettlements}
            onlyMismatches={onlyMismatches}
            onOnlyMismatchesChange={setOnlyMismatches}
          />
          <Kpi kpi={kpi} />
        </Stack>
      </Paper>
      <Paper>
        <Stack
          sx={{
            px: 2,
            pt: 2,
          }}
        >
          <Typography variant="h5">{t('otc-settlements')}</Typography>
        </Stack>

        <Form methods={methods}>
          <SettlementsSearchForm />
        </Form>

        <Scrollbar>
          <Table>
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <SettlementsTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      settlementsEnabled={settlementsLoadEnabled}
                      detailQuery={detailByUuid.get(row.id)}
                      onRowAction={() => setSelectedTradeUuid(row.id)}
                    />
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          page={table.page}
          count={total}
          rowsPerPage={table.rowsPerPage}
          rowsPerPageOptions={[25, 50, 100, 200]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
      <TradeDetailsModal
        open={!!selectedTradeUuid}
        otcTradeUuid={selectedTradeUuid}
        onClose={() => setSelectedTradeUuid(null)}
        onOpenTrade={setSelectedTradeUuid}
      />
    </Stack>
  );
};

export default OtcSettlementsPage;
