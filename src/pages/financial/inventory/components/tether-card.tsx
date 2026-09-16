import type { InventoryCurrencySummary } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { MappedInventoryDigest } from '@/domains/inventory/mappers/inventory-digest.mapper';
import type { FC } from 'react';

import dayjs from 'dayjs';
import { Banknote, ChartLine, CircleFadingPlus, Landmark } from 'lucide-react';

import { Avatar, Box, Button, Card, Stack, Typography } from '@mui/material';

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
import { useInventoryBalanceComparison } from '@/domains/inventory/hooks/useInventoryBalanceComparison';
import { useInventoryDigest } from '@/domains/inventory/hooks/useInventoryDigest';
import { InventoryState } from '@/types/inventory-movement.types';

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

interface TetherCardProps {
  /** Every USDT provider added up; absent until the dashboard loads, or with no USDT pair. */
  summary?: InventoryCurrencySummary;
  /** The dashboard's first load, before `summary` can be told apart from no tether pair. */
  loading?: boolean;
  refetchInterval: number | false;
  /** Left out when there is no USDT pair to record a trade against. */
  onRecordTrade?: () => void;
}

/** A digest's tether total — zero once loaded with no tether movement, empty before. */
const tetherTotal = (digest?: MappedInventoryDigest) =>
  digest ? (digest.totalByCurrency[CurrencyType.USDT] ?? '0') : undefined;

// ----------------------------------------------------------------------

/**
 * The platform's tether position, every provider holding it added up: where
 * stock started and stands, what users traded against it, and what is still to
 * be settled with the market — overall and today, from the movement digest.
 * Each amount to settle carries its stop-loss — the price past which settling
 * it loses money. Always on the page, whether or not a provider holds tether.
 */
export const TetherCard: FC<TetherCardProps> = ({
  summary,
  loading,
  refetchInterval,
  onRecordTrade,
}) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  const canSeeDigest = can(PERM.otcGetInventoryDigest);
  const canSeeComparison = can(PERM.otcGetCurrencyInventoryBalanceComparison);

  const { data: currencies } = useCurrencies();

  // The digest's end is exclusive, so a day runs up to the next midnight; the
  // remainder starts at the epoch — every movement ever recorded.
  const today = dayjs().startOf('day');
  const tomorrow = today.add(1, 'day').toISOString();
  const digestOptions = { query: { enabled: canSeeDigest, refetchInterval } };

  const { data: allTime, isLoading: allTimeLoading } = useInventoryDigest(
    { period_from: dayjs(0).toISOString(), period_to: tomorrow },
    digestOptions
  );
  const { data: todays, isLoading: todaysLoading } = useInventoryDigest(
    { period_from: today.toISOString(), period_to: tomorrow },
    digestOptions
  );

  // The difference and what it needs come worked out from the backend.
  const { data: comparison, isLoading: comparisonLoading } = useInventoryBalanceComparison(
    CurrencyType.USDT,
    { query: { enabled: canSeeComparison, refetchInterval } }
  );

  const settlementRemainder = tetherTotal(allTime);
  const settlementToday = tetherTotal(todays);

  const unit = summary ? unitOf(summary) : CurrencyType.USDT;
  const isAlerting =
    summary?.state === InventoryState.ALERT || summary?.state === InventoryState.NEGATIVE;
  const status = comparison?.comparison_status;

  // Nothing to settle, nothing to lose on — the sub-line is left out.
  const stopLoss = (side: TradeSideType | undefined) => {
    if (!summary || !side) return {};

    return {
      subLabel: t(
        side === TradeSideType.BUY ? 'inventory.buy-stop-loss' : 'inventory.sell-stop-loss'
      ),
      subValue: <Figure value={stopLossPrice(summary, side)} size="sm" />,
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
                value={<Figure value={summary?.initial_balance} unit={unit} loading={loading} />}
              />
              <StatRow
                icon={<Landmark />}
                label={t('inventory.current-balance')}
                value={<Figure value={summary?.current_balance} unit={unit} loading={loading} />}
              />
            </StatPanel>

            <StatPanel>
              <StatRow
                icon={<Banknote />}
                label={t('inventory.bought-from-users')}
                value={
                  <Figure value={summary?.bought_from_user_volume} unit={unit} loading={loading} />
                }
                subLabel={t('inventory.avg-buy-price')}
                subValue={
                  <Figure value={summary?.bought_from_user_avg_price} size="sm" loading={loading} />
                }
              />
              <StatRow
                icon={<Banknote />}
                label={t('inventory.sold-to-users')}
                value={
                  <Figure value={summary?.sold_to_user_volume} unit={unit} loading={loading} />
                }
                subLabel={t('inventory.avg-sell-price')}
                subValue={
                  <Figure value={summary?.sold_to_user_avg_price} size="sm" loading={loading} />
                }
              />
            </StatPanel>
          </Stack>

          <StatPanel sx={{ justifyContent: 'space-between' }}>
            {canSeeDigest && (
              <StatRow
                icon={<ChartLine />}
                label={t('inventory.settlement-remainder')}
                value={<Figure value={settlementRemainder} unit={unit} loading={allTimeLoading} />}
                {...stopLoss(
                  signOfAmount(settlementRemainder) ? sideForAmount(settlementRemainder) : undefined
                )}
              />
            )}
            {canSeeDigest && (
              <StatRow
                icon={<ChartLine />}
                label={t('inventory.settlement-today')}
                value={<Figure value={settlementToday} unit={unit} loading={todaysLoading} />}
                {...stopLoss(
                  signOfAmount(settlementToday) ? sideForAmount(settlementToday) : undefined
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
                    value={comparison?.difference}
                    unit={unit}
                    color={statusColor(status)}
                    loading={comparisonLoading}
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
