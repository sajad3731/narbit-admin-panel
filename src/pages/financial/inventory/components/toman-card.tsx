import type { FC } from 'react';

import { Banknote, ChartLine, CirclePercent, Landmark } from 'lucide-react';

import { Avatar, Box, Card, Skeleton, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { CurrencyType, TreasuryBalanceComparisonStatusType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { TChip } from '@/components/translated-chip';
import { BalanceComparisonStatusChipMapper } from '@/constants/chips';
import { usePlatformAccountsTotalBalance } from '@/domains/configs/platform-bank-accounts/hooks/usePlatformAccountsTotalBalance';
import { usePlatformBankVsWalletBalanceComparison } from '@/domains/configs/platform-bank-accounts/hooks/usePlatformBankVsWalletBalanceComparison';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { useTotalUserWalletBalance } from '@/domains/ledger/hooks/useTotalUserWalletBalance';

import { statusColor } from '../utils';
import { Figure, FIGURE_TYPOGRAPHY, StatPanel, StatRow } from './stat-row';

// ----------------------------------------------------------------------

interface TomanCardProps {
  refetchInterval: number | false;
}

// ----------------------------------------------------------------------

/**
 * The platform's toman position: what its bank accounts hold against what it
 * owes users in their wallets. The comparison endpoint carries both totals and
 * their difference; a role without it still sees whichever total it can fetch
 * on its own.
 */
export const TomanCard: FC<TomanCardProps> = ({ refetchInterval }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  const canCompare = can(PERM.fiatGetPlatformBankVsWalletBalanceComparison);
  const canSeeBanks = canCompare || can(PERM.fiatGetPlatformAccountsTotalBalance);
  const canSeeWallets = canCompare || can(PERM.ledgerGetTotalUserWalletBalance);

  const { data: currencies } = useCurrencies();
  // `isLoading` is the first fetch only, and stays false for a query that never runs.
  const { data: comparison, isLoading: comparisonLoading } =
    usePlatformBankVsWalletBalanceComparison({
      query: { enabled: canCompare, refetchInterval },
    });
  // The single totals only stand in when the comparison is out of reach.
  const { data: banks, isLoading: banksLoading } = usePlatformAccountsTotalBalance({
    query: { enabled: !canCompare && canSeeBanks, refetchInterval },
  });
  const { data: wallets, isLoading: walletsLoading } = useTotalUserWalletBalance(CurrencyType.IRR, {
    query: { enabled: !canCompare && canSeeWallets, refetchInterval },
  });

  if (!canSeeBanks && !canSeeWallets) return null;

  const bankTotal = canCompare ? comparison?.bank_balance_total : banks?.total_balance;
  const walletTotal = canCompare ? comparison?.wallet_balance_total : wallets?.total_balance;

  const status = comparison?.comparison_status;
  const differenceColor = statusColor(status);

  return (
    <Card sx={{ p: { xs: 2, sm: 3, md: 4 }, borderRadius: 3 }}>
      <Stack sx={{ gap: 2 }}>
        <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
          <Avatar
            src={currencies?.metaByCode?.[CurrencyType.IRR]?.logo_url}
            alt={CurrencyType.IRR}
            sx={{ width: 32, height: 32 }}
          />
          <Typography variant="h5">{t('toman')}</Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gap: { xs: 1.5, sm: 2 },
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          }}
        >
          <StatPanel>
            {canSeeBanks && (
              <StatRow
                icon={<Landmark />}
                label={t('inventory.banks-total')}
                value={
                  <Figure
                    value={bankTotal}
                    loading={canCompare ? comparisonLoading : banksLoading}
                  />
                }
              />
            )}
            {canSeeWallets && (
              <StatRow
                icon={<Banknote />}
                label={t('inventory.user-wallets-total')}
                value={
                  <Figure
                    value={walletTotal}
                    loading={canCompare ? comparisonLoading : walletsLoading}
                  />
                }
              />
            )}
          </StatPanel>

          {canCompare && (
            <StatPanel>
              <StatRow
                icon={<ChartLine />}
                label={t('inventory.delta')}
                value={
                  <Figure
                    value={comparison?.difference}
                    color={differenceColor}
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
              />
              <StatRow
                icon={<CirclePercent />}
                label={t('inventory.deviation-percent')}
                value={
                  <Typography sx={{ typography: FIGURE_TYPOGRAPHY.md, color: differenceColor }}>
                    {comparison?.difference_percent != null ? (
                      `${comparison.difference_percent}%`
                    ) : comparisonLoading ? (
                      <Skeleton variant="text" width={60} />
                    ) : (
                      '-'
                    )}
                  </Typography>
                }
              />
            </StatPanel>
          )}
        </Box>
      </Stack>
    </Card>
  );
};
