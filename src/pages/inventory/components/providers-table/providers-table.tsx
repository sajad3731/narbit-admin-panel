import type { TableHeadCellProps } from '@/components/table';
import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { InventoryRowAction } from './row-actions';
import type { FC } from 'react';

import { Card, Table, TableBody, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';

import { ProvidersTableRow } from './providers-table-row';

// ----------------------------------------------------------------------

interface ProvidersTableProps {
  rows: MappedInventoryDashboardRow[];
  loading: boolean;
  onAction: (action: InventoryRowAction, row: MappedInventoryDashboardRow) => void;
}

// ----------------------------------------------------------------------

/** Every provider+currency pair at a glance, with what can be recorded against it. */
export const ProvidersTable: FC<ProvidersTableProps> = ({ rows, loading, onAction }) => {
  const { t } = useTranslate('common');

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('inventory.source') },
    { label: t('currency') },
    { label: t('inventory.initial-balance') },
    { label: t('inventory.current-balance') },
    { label: t('inventory.desired-balance') },
    { label: t('inventory.delta') },
    { label: t('inventory.deviation-percent') },
    { label: t('status') },
    { label: t('action'), align: 'center' },
  ];

  return (
    <Card>
      <Typography variant="subtitle1" sx={{ p: 3 }}>
        {t('inventory.providers')}
      </Typography>

      <Scrollbar>
        <Table sx={{ minWidth: 1000 }}>
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            {loading ? (
              <TableSkeleton rowCount={3} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <ProvidersTableRow
                    key={row.otc_provider_inventory_config_uuid}
                    row={row}
                    rowNumber={index + 1}
                    onAction={(action) => onAction(action, row)}
                  />
                ))}
                <TableNoData notFound={!rows.length} />
              </>
            )}
          </TableBody>
        </Table>
      </Scrollbar>
    </Card>
  );
};
