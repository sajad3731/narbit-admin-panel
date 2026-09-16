import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { FC } from 'react';

import type { InventoryRowAction } from './components/providers-table/row-actions';

import { GitCompareArrows, History, ShoppingCart } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button, Grid, Skeleton, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { paths } from '@/routes/paths';

import { toJalali } from '@/utils/date';

import { CurrencyType } from '@/api/generated/api';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useInventoryDashboard } from '@/domains/inventory/hooks/useInventoryDashboard';

import { FutureActionButton } from '@/components/future-action-button';
import { EditConfigDialog } from './components/dialogs/edit-config-dialog';
import { MovementDialog } from './components/dialogs/movement-dialog';
import { RecordTradeDialog } from './components/dialogs/record-trade-dialog';
import { ProvidersTable } from './components/providers-table/providers-table';
import { TetherCard } from './components/tether-card';
import { TomanCard } from './components/toman-card';
import { compareByUrgency } from './utils';

// ----------------------------------------------------------------------

/**
 * The dialog open on the page: a row action with the pair it acts on, or
 * recording a trade, whose dialog picks the pair. UI-only, so the keys are ours.
 */
type OpenDialog =
  { action: 'record-trade' } | { action: InventoryRowAction; row: MappedInventoryDashboardRow };

// ----------------------------------------------------------------------

/**
 * Inventory management — two fixed cards, tether (every provider added up) and
 * toman (set against users' wallets and the platform's bank accounts), then
 * every pair in one table with what can be recorded against it.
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
  // Tether's pairs — the card adds them up, and a trade is recorded against one.
  const tetherRows = useMemo(
    () => rows.filter(({ currency_type }) => currency_type === CurrencyType.USDT),
    [rows]
  );

  const isLoading = isFetching && !data;

  const dialogRow = (action: InventoryRowAction) =>
    openDialog && openDialog.action !== 'record-trade' && openDialog.action === action
      ? openDialog.row
      : null;
  const closeDialog = () => setOpenDialog(null);

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Stack
        direction="row"
        sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <Stack sx={{ gap: 0.5 }}>
          <Typography variant="h4">{t('inventory.dashboard-title')}</Typography>
          {data?.generated_at ? (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {t('inventory.last-refreshed')}: {toJalali(data.generated_at, 'YYYY/MM/DD HH:mm')}
            </Typography>
          ) : isLoading ? (
            <Typography variant="caption">
              <Skeleton variant="text" width={160} />
            </Typography>
          ) : null}
        </Stack>

        {/* <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}> */}
        <Grid container sx={{ alignItems: 'center' }} spacing={{ xs: 1.5, sm: 2 }}>
          <Can perm={PERM.otcSearchOtcProviderInventoryMovements}>
            <Grid size={{ xs: 12, sm: 'auto' }}>
              <Button
                component={RouterLink}
                href={paths.financial.inventory.transactions}
                variant="soft"
                color="inherit"
                startIcon={<GitCompareArrows size={20} />}
                fullWidth
              >
                {t('inventory.transactions')}
              </Button>
            </Grid>
          </Can>
          <Can perm={PERM.otcGetInventoryPnlTransactions}>
            <Grid size={{ xs: 12, sm: 'auto' }}>
              <Button
                component={RouterLink}
                href={paths.financial.inventory.pnlHistory}
                variant="soft"
                color="inherit"
                startIcon={<History size={20} />}
                fullWidth
              >
                {t('inventory.pnl-history')}
              </Button>
            </Grid>
          </Can>
          {/* No endpoint behind this yet — on the page so admins know it is coming. */}
          <Grid size={{ xs: 12, sm: 'auto' }}>
            <FutureActionButton
              variant="soft"
              color="inherit"
              startIcon={<ShoppingCart size={20} />}
              label={t('inventory.one-way-trades')}
              fullWidth
            />
          </Grid>
        </Grid>
      </Stack>

      <TetherCard
        summary={data?.summaryByCurrency[CurrencyType.USDT]}
        loading={isLoading}
        refetchInterval={refetchInterval}
        // With no tether pair there is nothing to record a trade against.
        onRecordTrade={
          tetherRows.length ? () => setOpenDialog({ action: 'record-trade' }) : undefined
        }
      />

      <TomanCard refetchInterval={refetchInterval} />

      <ProvidersTable
        rows={rows}
        loading={isLoading}
        onAction={(action, row) => setOpenDialog({ action, row })}
      />

      <RecordTradeDialog
        open={openDialog?.action === 'record-trade'}
        rows={tetherRows}
        onClose={closeDialog}
      />
      <MovementDialog variant="topup" row={dialogRow('topup')} onClose={closeDialog} />
      <MovementDialog variant="withdrawal" row={dialogRow('withdrawal')} onClose={closeDialog} />
      <MovementDialog variant="correction" row={dialogRow('correction')} onClose={closeDialog} />
      <EditConfigDialog row={dialogRow('edit-config')} onClose={closeDialog} />
    </Stack>
  );
};

export default InventoryPage;
