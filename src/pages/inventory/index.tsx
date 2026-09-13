import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { InventoryRowAction } from './components/providers-table/row-actions';
import type { FC } from 'react';

import { useMemo, useState } from 'react';

import { Skeleton, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { useInventoryDashboard } from '@/domains/inventory/hooks/useInventoryDashboard';
import { toJalali } from '@/utils/date';
import { isIrrCurrency } from '@/utils/number';

import { EditConfigDialog } from './components/dialogs/edit-config-dialog';
import { MovementDialog } from './components/dialogs/movement-dialog';
import { RecordTradeDialog } from './components/dialogs/record-trade-dialog';
import { PairCard } from './components/pair-card';
import { ProvidersTable } from './components/providers-table/providers-table';
import { TomanCard } from './components/toman-card';
import { compareByUrgency } from './utils';

// ----------------------------------------------------------------------

/** The dialog open on the page, and the pair it acts on. UI-only, so the keys are ours. */
interface OpenDialog {
  action: InventoryRowAction | 'record-trade';
  row: MappedInventoryDashboardRow;
}

// ----------------------------------------------------------------------

/**
 * Inventory management — every provider's stock of every currency against where
 * it should stand. A card per pair, the toman side in a card of its own (set
 * against users' wallets and the platform's bank accounts), then every pair in
 * one table with what can be recorded against it.
 */
const InventoryPage: FC = () => {
  const { t } = useTranslate('common');

  const [openDialog, setOpenDialog] = useState<OpenDialog | null>(null);

  // A refetch under an open dialog would move the figures the admin is working from.
  const refetchInterval = openDialog ? false : 30_000;

  const { data, isFetching } = useInventoryDashboard({
    query: { refetchInterval, placeholderData: (previous) => previous },
  });

  const rows = useMemo(() => [...(data?.rows ?? [])].sort(compareByUrgency), [data]);
  // Toman is weighed against users' wallets and the bank accounts in its own card.
  const cardRows = useMemo(
    () => rows.filter(({ currency_type }) => !isIrrCurrency(currency_type)),
    [rows]
  );

  const isLoading = isFetching && !data;

  const dialogRow = (action: OpenDialog['action']) =>
    openDialog?.action === action ? openDialog.row : null;
  const closeDialog = () => setOpenDialog(null);

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Stack
        direction="row"
        sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <Typography variant="h4">{t('inventory.dashboard-title')}</Typography>
        {data?.generated_at ? (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('inventory.last-refreshed')}: {toJalali(data.generated_at, 'YYYY/MM/DD HH:mm')}
          </Typography>
        ) : null}
      </Stack>

      {isLoading ? (
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 3 }} />
      ) : (
        cardRows.map((row) => (
          <PairCard
            key={row.otc_provider_inventory_config_uuid}
            row={row}
            onRecordTrade={() => setOpenDialog({ action: 'record-trade', row })}
          />
        ))
      )}

      <TomanCard refetchInterval={refetchInterval} />

      <ProvidersTable
        rows={rows}
        loading={isLoading}
        onAction={(action, row) => setOpenDialog({ action, row })}
      />

      <RecordTradeDialog row={dialogRow('record-trade')} onClose={closeDialog} />
      <MovementDialog variant="topup" row={dialogRow('topup')} onClose={closeDialog} />
      <MovementDialog variant="withdrawal" row={dialogRow('withdrawal')} onClose={closeDialog} />
      <MovementDialog variant="correction" row={dialogRow('correction')} onClose={closeDialog} />
      <EditConfigDialog row={dialogRow('edit-config')} onClose={closeDialog} />
    </Stack>
  );
};

export default InventoryPage;
