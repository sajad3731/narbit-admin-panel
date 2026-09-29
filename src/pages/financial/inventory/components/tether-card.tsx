import type {
  InventoryCurrencySummary,
  MappedInventoryDashboardRow,
} from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { FC } from 'react';

import { useState } from 'react';

import { Banknote, ChartLine, CircleFadingPlus, Landmark } from 'lucide-react';

import {
  Avatar,
  Box,
  Button,
  Card,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import {
  CurrencyType,
  TradeSideType,
  TreasuryBalanceComparisonStatusType,
} from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { TChip } from '@/components/translated-chip';
import { BalanceComparisonStatusChipMapper } from '@/constants/chips';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  sideForAmount,
  sideForStatus,
  signOfAmount,
  statusColor,
  stopLossPrice,
  unitOf,
} from '../utils';
import { Figure, StatPanel, StatRow } from './stat-row';

// ----------------------------------------------------------------------

// The theme's ToggleButtonGroup strips each button's own border for the shared segmented-track
// look elsewhere in the app; the source picker wants separate pills instead, so this restores one.
const sourcePillSx = {
  px: 1.5,
  py: 0.5,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 1,
  '&.Mui-selected, &.Mui-selected:hover': {
    borderColor: 'warning.main',
    color: 'warning.main',
    bgcolor: 'transparent',
  },
} as const;

interface TetherCardProps {
  /** Every USDT provider added up; absent until the dashboard loads, or with no USDT pair. */
  summary?: InventoryCurrencySummary;
  /** One row per USDT provider — lets the admin look at a single source instead of the total. */
  tetherRows: MappedInventoryDashboardRow[];
  /** The dashboard's first load, before `summary` can be told apart from no tether pair. */
  loading?: boolean;
  /** Left out when there is no USDT pair to record a trade against. */
  onRecordTrade?: () => void;
}

// ----------------------------------------------------------------------

/**
 * The platform's tether position, every provider holding it added up: where
 * stock started and stands, what users traded against it, and what is still to
 * be settled with the market, from the movement digest.
 * Each amount to settle carries its stop-loss — the price past which settling
 * it loses money. Always on the page, whether or not a provider holds tether.
 */
export const TetherCard: FC<TetherCardProps> = ({
  summary,
  tetherRows,
  loading,
  onRecordTrade,
}) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // 'AGGREGATE' (the default) is every provider added up; otherwise one provider's own row.
  const [source, setSource] = useState<'AGGREGATE' | string>('AGGREGATE');
  // A provider the dashboard stops returning would leave the card blank with no pill left to
  // reset it, so a selection whose row is gone falls back to the aggregate.
  const selectedRow = tetherRows.find((row) => row.provider_name === source);
  const activeSource = source !== 'AGGREGATE' && selectedRow ? source : 'AGGREGATE';
  const active = activeSource === 'AGGREGATE' ? summary : selectedRow;

  const canSeeDigest = can(PERM.otcGetInventoryDigest);
  const canSeeComparison = can(PERM.otcGetCurrencyInventoryBalanceComparison);

  const { data: currencies } = useCurrencies();

  const unit = active ? unitOf(active) : CurrencyType.USDT;
  // const isAlerting =
  //   active?.state === InventoryState.ALERT || active?.state === InventoryState.NEGATIVE;
  // What the last topup/withdrawal left unsettled, and with the window's own flow added, what is
  // still to settle overall — the desired balance plays no part in either.
  const settlementRemainder = active?.settlement_remainder;
  const settlementDelta = active?.settlement_delta;
  const remainderSign = signOfAmount(settlementDelta);
  const status =
    remainderSign < 0
      ? TreasuryBalanceComparisonStatusType.NEEDS_TOPUP
      : remainderSign > 0
        ? TreasuryBalanceComparisonStatusType.NEEDS_SELL
        : TreasuryBalanceComparisonStatusType.BALANCED;

  // Nothing to settle, nothing to lose on — the sub-line is left out.
  const stopLoss = (side: TradeSideType | undefined) => {
    if (!active || !side) return {};

    return {
      subLabel: t(
        side === TradeSideType.BUY ? 'inventory.buy-stop-loss' : 'inventory.sell-stop-loss'
      ),
      subValue: <Figure value={stopLossPrice(active, side)} size="sm" />,
    };
  };

  return (
    <Card sx={{ p: { xs: 2, sm: 3, md: 4 }, borderRadius: 3 }}>
      <Stack sx={{ gap: 2 }}>
        <Stack
          direction="row"
          sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
        >
          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            <Avatar
              src={
                summary?.currency_meta?.logo_url ??
                currencies?.metaByCode?.[CurrencyType.USDT]?.logo_url
              }
              alt={CurrencyType.USDT}
              sx={{ width: 32, height: 32 }}
            />
            <Typography variant="h5">{t('usdt')}</Typography>
          </Stack>

          {/* Booked as a trade fill against the provider picked in the dialog. */}
          {onRecordTrade && (
            <Can perm={PERM.otcRecordManualTradeFill}>
              <Button
                variant="outlined"
                startIcon={<CircleFadingPlus size={20} />}
                onClick={onRecordTrade}
              >
                {t('inventory.record-trade')}
              </Button>
            </Can>
          )}
        </Stack>

        {/* Every provider by default; pick one to see its own figures instead of the total. Each
            pill keeps its own border — the theme's shared ToggleButtonGroup box is switched off. */}
        {tetherRows.length > 1 && (
          <ToggleButtonGroup
            exclusive
            size="small"
            value={activeSource}
            onChange={(_, next: string | null) => {
              // MUI emits `null` when the active button is clicked again — keep the source.
              if (next) setSource(next);
            }}
            sx={{ flexWrap: 'wrap', gap: 1, border: 'none', p: 0 }}
          >
            <ToggleButton value="AGGREGATE" sx={sourcePillSx}>
              {t('inventory.aggregate')}
            </ToggleButton>
            {tetherRows.map((row) => (
              <ToggleButton key={row.provider_name} value={row.provider_name} sx={sourcePillSx}>
                {row.provider_name}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        )}

        <Box
          sx={{
            display: 'grid',
            gap: { xs: 1.5, sm: 2 },
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          }}
        >
          <Stack sx={{ gap: { xs: 1.5, sm: 2 } }}>
            <StatPanel>
              <StatRow
                icon={<Landmark />}
                label={t('inventory.initial-balance')}
                value={<Figure value={active?.initial_balance} unit={unit} loading={loading} />}
              />
              <StatRow
                icon={<Landmark />}
                label={t('inventory.current-balance')}
                value={<Figure value={active?.current_balance} unit={unit} loading={loading} />}
              />
            </StatPanel>

            <StatPanel>
              <StatRow
                icon={<Banknote />}
                label={t('inventory.bought-from-users')}
                value={
                  <Figure value={active?.bought_from_user_volume} unit={unit} loading={loading} />
                }
                subLabel={t('inventory.avg-buy-price')}
                subValue={
                  <Figure value={active?.bought_from_user_avg_price} size="sm" loading={loading} />
                }
              />
              <StatRow
                icon={<Banknote />}
                label={t('inventory.sold-to-users')}
                value={<Figure value={active?.sold_to_user_volume} unit={unit} loading={loading} />}
                subLabel={t('inventory.avg-sell-price')}
                subValue={
                  <Figure value={active?.sold_to_user_avg_price} size="sm" loading={loading} />
                }
              />
            </StatPanel>
          </Stack>

          <StatPanel sx={{ justifyContent: 'space-between' }}>
            {canSeeDigest && (
              <StatRow
                icon={<ChartLine />}
                label={t('inventory.settlement-remainder')}
                value={<Figure value={settlementRemainder} unit={unit} loading={loading} />}
                {...stopLoss(
                  signOfAmount(settlementRemainder) ? sideForAmount(settlementRemainder) : undefined
                )}
              />
            )}
            {canSeeComparison && (
              <StatRow
                icon={<ChartLine />}
                label={t('inventory.delta')}
                // TODO: need to be enable
                // labelAdornment={
                //   isAlerting ? (
                //     <Box sx={{ display: 'flex', flexShrink: 0, color: 'error.main' }}>
                //       <BellRing size={20} />
                //     </Box>
                //   ) : null
                // }
                value={
                  <Figure
                    value={settlementDelta}
                    unit={unit}
                    color={statusColor(status)}
                    loading={loading}
                  />
                }
                valueAdornment={
                  !status || status === TreasuryBalanceComparisonStatusType.BALANCED ? null : (
                    <TChip
                      size="small"
                      variant="soft"
                      {...BalanceComparisonStatusChipMapper[status]}
                    />
                  )
                }
                {...stopLoss(sideForStatus(status))}
              />
            )}
          </StatPanel>
        </Box>
      </Stack>
    </Card>
  );
};
