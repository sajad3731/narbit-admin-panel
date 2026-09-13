import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { FC } from 'react';

import { Banknote, BellRing, ChartLine, CircleFadingPlus, Landmark } from 'lucide-react';

import { Avatar, Box, Button, Card, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { TradeSideType } from '@/api/generated/api';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { TChip } from '@/components/translated-chip';
import { InventoryNeedChipMapper } from '@/constants/chips';
import { InventoryNeed, InventoryState } from '@/types/inventory-movement.types';

import { getInventoryNeed, signOfAmount, sideForAmount, stopLossPrice, unitOf } from '../utils';
import { Figure, StatPanel, StatRow } from './stat-row';

// ----------------------------------------------------------------------

interface PairCardProps {
  row: MappedInventoryDashboardRow;
  onRecordTrade: () => void;
}

// ----------------------------------------------------------------------

/**
 * One provider's stock of one currency: where it started and stands, what users
 * traded against it, and what is still to be settled with the market. Each
 * amount to settle carries its stop-loss — the price past which settling it
 * loses money.
 */
export const PairCard: FC<PairCardProps> = ({ row, onRecordTrade }) => {
  const { t } = useTranslate('common');

  const unit = unitOf(row);
  const need = getInventoryNeed(row);
  const isAlerting = row.state === InventoryState.ALERT || row.state === InventoryState.NEGATIVE;
  const needColor =
    need === InventoryNeed.BALANCED ? undefined : `${InventoryNeedChipMapper[need].color}.main`;

  // Nothing to settle, nothing to lose on — the sub-line is left out.
  const stopLoss = (amount: string) => {
    if (!signOfAmount(amount)) return {};

    const side = sideForAmount(amount);
    return {
      subLabel: t(
        side === TradeSideType.BUY ? 'inventory.buy-stop-loss' : 'inventory.sell-stop-loss'
      ),
      subValue: <Figure value={stopLossPrice(row, side)} size="sm" />,
    };
  };

  return (
    <Card sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3 }}>
      <Stack sx={{ gap: 2 }}>
        <Stack
          direction="row"
          sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
        >
          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            <Avatar
              src={row.currency_meta?.logo_url}
              alt={row.currency_type}
              sx={{ width: 32, height: 32 }}
            />
            <Typography variant="h5">
              {row.currency_meta?.persian_name ?? row.currency_type}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {row.provider_name}
            </Typography>
          </Stack>

          {/* Buying records a topup and selling a withdrawal; the dialog offers
              the sides the role can record. */}
          <Can anyOf={[PERM.otcRecordTopup, PERM.otcRecordWithdrawal]}>
            <Button
              variant="outlined"
              endIcon={<CircleFadingPlus size={20} />}
              onClick={onRecordTrade}
            >
              {t('inventory.record-trade')}
            </Button>
          </Can>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          }}
        >
          <Stack sx={{ gap: 2 }}>
            <StatPanel>
              <StatRow
                icon={<Landmark size={24} />}
                label={t('inventory.initial-balance')}
                value={<Figure value={row.initial_balance} unit={unit} />}
              />
              <StatRow
                icon={<Landmark size={24} />}
                label={t('inventory.current-balance')}
                value={<Figure value={row.current_balance} unit={unit} />}
              />
            </StatPanel>

            <StatPanel>
              <StatRow
                icon={<Banknote size={24} />}
                label={t('inventory.bought-from-users')}
                value={<Figure value={row.bought_from_user_volume} unit={unit} />}
                subLabel={t('inventory.avg-buy-price')}
                subValue={<Figure value={row.bought_from_user_avg_price} size="sm" />}
              />
              <StatRow
                icon={<Banknote size={24} />}
                label={t('inventory.sold-to-users')}
                value={<Figure value={row.sold_to_user_volume} unit={unit} />}
                subLabel={t('inventory.avg-sell-price')}
                subValue={<Figure value={row.sold_to_user_avg_price} size="sm" />}
              />
            </StatPanel>
          </Stack>

          <StatPanel sx={{ justifyContent: 'space-between' }}>
            <StatRow
              icon={<ChartLine size={24} />}
              label={t('inventory.settlement-remainder')}
              value={<Figure value={row.settlement_remainder} unit={unit} />}
              {...stopLoss(row.settlement_remainder)}
            />
            <StatRow
              icon={<ChartLine size={24} />}
              label={t('inventory.settlement-today')}
              value={<Figure value={row.settlement_remainder_today} unit={unit} />}
              {...stopLoss(row.settlement_remainder_today)}
            />
            <StatRow
              icon={<ChartLine size={24} />}
              label={t('inventory.delta')}
              labelAdornment={
                isAlerting ? (
                  <Box sx={{ display: 'flex', color: 'error.main' }}>
                    <BellRing size={20} />
                  </Box>
                ) : null
              }
              value={<Figure value={row.delta} unit={unit} color={needColor} />}
              valueAdornment={
                need === InventoryNeed.BALANCED ? null : (
                  <TChip size="small" variant="soft" {...InventoryNeedChipMapper[need]} />
                )
              }
              {...stopLoss(row.delta)}
            />
          </StatPanel>
        </Box>
      </Stack>
    </Card>
  );
};
