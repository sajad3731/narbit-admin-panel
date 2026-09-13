import type { FC } from 'react';

import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

import {
  Alert,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';

import { CurrencyType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { CopyableText } from '@/components/copyable-text';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { TableNoData, TableSkeleton } from '@/components/table';
import { TChip } from '@/components/translated-chip';
import { usePlatformAccountsTotalBalance } from '@/domains/configs/platform-bank-accounts/hooks/usePlatformAccountsTotalBalance';
import { useRefreshPlatformBankAccountBalance } from '@/domains/configs/platform-bank-accounts/hooks/useRefreshPlatformBankAccountBalance';
import { useTotalUserWalletBalance } from '@/domains/ledger/hooks/useTotalUserWalletBalance';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import { subtractDecimalStrings } from '@/utils/number';
import { signedAmountSxColor } from '@/utils/ui';

// ----------------------------------------------------------------------

type BalanceStatProps = {
  label: string;
  value?: string | null;
  isLoading?: boolean;
  color?: string;
};

const BalanceStat: FC<BalanceStatProps> = ({ label, value, isLoading, color }) => (
  <Stack
    sx={{
      flex: '1 1 220px',
      gap: 0.5,
      p: 2,
      borderRadius: 1.5,
      border: 1,
      borderColor: 'divider',
    }}
  >
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    {isLoading && value == null ? (
      <Skeleton variant="text" width={120} />
    ) : (
      <ShowCurrency
        value={value}
        stackProps={{ sx: { justifyContent: 'flex-start', color } }}
        typographyProps={{ variant: 'subtitle1' }}
      />
    )}
  </Stack>
);

// ----------------------------------------------------------------------

export const PlatformAccountBalances: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // Each total is its own endpoint: a role sees whichever it holds, and the
  // bank-vs-users comparison only when it holds both.
  const canSeeAccounts = can(PERM.fiatGetPlatformAccountsTotalBalance);
  const canSeeUserWallets = can(PERM.ledgerGetTotalUserWalletBalance);
  const canRefresh = can(PERM.fiatRefreshPlatformBankAccountBalance);

  const accounts = usePlatformAccountsTotalBalance({ query: { enabled: canSeeAccounts } });
  const userWallets = useTotalUserWalletBalance(CurrencyType.IRR, {
    query: { enabled: canSeeUserWallets },
  });
  const {
    mutate: refreshBalance,
    isPending: isRefreshing,
    variables: refreshing,
  } = useRefreshPlatformBankAccountBalance();

  if (!canSeeAccounts && !canSeeUserWallets) return null;

  const rows = accounts.data?.rows ?? [];
  const difference =
    accounts.data && userWallets.data
      ? subtractDecimalStrings(accounts.data.total_balance, userWallets.data.total_balance)
      : null;

  const onRefresh = (platformBankAccountConfigUuid: string) =>
    refreshBalance(
      { platformBankAccountConfigUuid },
      { onSuccess: () => toast.success(t('platform-bank-balances.refresh-success')) }
    );

  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="h6">{t('platform-bank-balances.title')}</Typography>
        {accounts.data?.generated_at ? (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('platform-bank-balances.cached-at')}:{' '}
            {toJalali(accounts.data.generated_at, 'YYYY/MM/DD HH:mm')}
          </Typography>
        ) : null}
      </Stack>

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2 }}>
        {canSeeAccounts ? (
          <BalanceStat
            label={t('platform-bank-balances.accounts-total')}
            value={accounts.data?.total_balance}
            isLoading={accounts.isFetching}
          />
        ) : null}
        {canSeeUserWallets ? (
          <BalanceStat
            label={t('platform-bank-balances.user-wallets-total')}
            value={userWallets.data?.total_balance}
            isLoading={userWallets.isFetching}
          />
        ) : null}
        {canSeeAccounts && canSeeUserWallets ? (
          <BalanceStat
            label={t('platform-bank-balances.difference')}
            value={difference}
            isLoading={accounts.isFetching || userWallets.isFetching}
            color={signedAmountSxColor(difference)}
          />
        ) : null}
      </Stack>

      {canSeeAccounts ? (
        <>
          <Alert severity="info" sx={{ mt: 2 }}>
            {t('platform-bank-balances.cache-hint')}
          </Alert>
          <Scrollbar sx={{ mt: 2 }}>
            <Table size="small" sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t('account-name')}</TableCell>
                  <TableCell>{t('sheba-number')}</TableCell>
                  <TableCell>{t('fiat-provider-type')}</TableCell>
                  <TableCell align="center">{t('platform-bank-balances.balance')}</TableCell>
                  <TableCell align="center">{t('platform-bank-balances.freshness')}</TableCell>
                  {canRefresh ? <TableCell align="center" /> : null}
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.isFetching && !accounts.data ? (
                  <TableSkeleton rowCount={3} cellCount={canRefresh ? 6 : 5} />
                ) : (
                  <>
                    {rows.map((row) => (
                      <TableRow key={row.platform_bank_account_config_uuid} hover>
                        <TableCell>
                          <Typography variant="body2" noWrap>
                            {row.account_name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <CopyableText text={row.sheba_number} tooltip />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap>
                            {t(`fiat-provider-types.${row.provider_type}`)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <ShowCurrency value={row.balance} />
                        </TableCell>
                        <TableCell align="center">
                          <TChip
                            size="small"
                            variant="soft"
                            color={row.is_stale ? 'warning' : 'success'}
                            label={
                              row.is_stale
                                ? t('platform-bank-balances.stale')
                                : t('platform-bank-balances.fresh')
                            }
                          />
                        </TableCell>
                        {canRefresh ? (
                          <TableCell align="center">
                            <Tooltip title={t('platform-bank-balances.refresh')}>
                              <IconButton
                                size="small"
                                loading={
                                  isRefreshing &&
                                  refreshing?.platformBankAccountConfigUuid ===
                                    row.platform_bank_account_config_uuid
                                }
                                onClick={() => onRefresh(row.platform_bank_account_config_uuid)}
                              >
                                <RefreshCw size={16} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        ) : null}
                      </TableRow>
                    ))}
                    <TableNoData notFound={!rows.length} />
                  </>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </>
      ) : null}
    </Paper>
  );
};
