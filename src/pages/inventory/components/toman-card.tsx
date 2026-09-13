import type { FC } from 'react';

import { Banknote, ChartLine, CirclePercent, Landmark } from 'lucide-react';

import { Avatar, Box, Card, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { CurrencyType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { TChip } from '@/components/translated-chip';
import { InventoryNeedChipMapper } from '@/constants/chips';
import { usePlatformAccountsTotalBalance } from '@/domains/configs/platform-bank-accounts/hooks/usePlatformAccountsTotalBalance';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { useTotalUserWalletBalance } from '@/domains/ledger/hooks/useTotalUserWalletBalance';
import { normalizeAndTrimDecimal, subtractDecimalStrings } from '@/utils/number';

import { signOfAmount } from '../utils';
import { Figure, StatPanel, StatRow } from './stat-row';

// ----------------------------------------------------------------------

interface TomanCardProps {
  refetchInterval: number | false;
}

// ----------------------------------------------------------------------

/**
 * The platform's toman position: what its bank accounts hold against what it
 * owes users in their wallets. Each total is its own endpoint, so a role sees
 * whichever it holds, and the comparison only with both.
 */
export const TomanCard: FC<TomanCardProps> = ({ refetchInterval }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  const canSeeBanks = can(PERM.fiatGetPlatformAccountsTotalBalance);
  const canSeeWallets = can(PERM.ledgerGetTotalUserWalletBalance);

  const { data: currencies } = useCurrencies();
  const { data: banks } = usePlatformAccountsTotalBalance({
    query: { enabled: canSeeBanks, refetchInterval },
  });
  const { data: wallets } = useTotalUserWalletBalance(CurrencyType.IRR, {
    query: { enabled: canSeeWallets, refetchInterval },
  });

  if (!canSeeBanks && !canSeeWallets) return null;

  const bankTotal = banks?.total_balance;
  const walletTotal = wallets?.total_balance;

  const difference =
    bankTotal != null && walletTotal != null
      ? subtractDecimalStrings(bankTotal, walletTotal)
      : null;
  // A ratio for display only — the amounts themselves never go through `Number`.
  const differencePercent =
    difference != null && signOfAmount(walletTotal) !== 0
      ? normalizeAndTrimDecimal(String((Number(difference) / Number(walletTotal)) * 100), {
          precision: 2,
        })
      : null;

  const sign = signOfAmount(difference);
  const differenceColor = sign < 0 ? 'error.main' : sign > 0 ? 'success.main' : undefined;

  return (
    <Card sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3 }}>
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
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          }}
        >
          <StatPanel>
            {canSeeBanks && (
              <StatRow
                icon={<Landmark size={24} />}
                label={t('inventory.banks-total')}
                value={<Figure value={bankTotal} />}
              />
            )}
            {canSeeWallets && (
              <StatRow
                icon={<Banknote size={24} />}
                label={t('inventory.user-wallets-total')}
                value={<Figure value={walletTotal} />}
              />
            )}
          </StatPanel>

          {canSeeBanks && canSeeWallets && (
            <StatPanel>
              <StatRow
                icon={<ChartLine size={24} />}
                label={t('inventory.delta')}
                value={<Figure value={difference} color={differenceColor} />}
                valueAdornment={
                  sign < 0 ? (
                    <TChip size="small" variant="soft" {...InventoryNeedChipMapper.SUPPLY} />
                  ) : null
                }
              />
              <StatRow
                icon={<CirclePercent size={24} />}
                label={t('inventory.deviation-percent')}
                value={
                  <Typography variant="subtitle1" sx={{ color: differenceColor }}>
                    {differencePercent == null ? '-' : `${differencePercent}%`}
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
