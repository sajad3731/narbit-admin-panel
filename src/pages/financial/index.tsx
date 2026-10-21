import { type FC } from 'react';

import { Box, Paper, Stack, Tab, Tabs, Typography, useMediaQuery, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { AccountToAccount } from './components/tabs/account-to-account';
import { CardToCard } from './components/tabs/card-to-card';
import { RialWithdrawal } from './components/tabs/rial-withdrawal';
import { UnassignedPayments } from './components/tabs/unassigned-payments';

// ------------------------------------------------------------ //

type TABS_TYPE = 'ACCOUNT_TO_ACCOUNT' | 'CARD_TO_CARD' | 'RIAL_WITHDRAWAL' | 'UNASSIGNED_PAYMENTS';

interface FinancialProps {
  selectedTab: TABS_TYPE;
}

const Financial: FC<FinancialProps> = ({ selectedTab }) => {
  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { push } = useRouter();
  const { can } = useRoles();

  const tabs: Record<TABS_TYPE, FC> = {
    ACCOUNT_TO_ACCOUNT: AccountToAccount,
    CARD_TO_CARD: CardToCard,
    RIAL_WITHDRAWAL: RialWithdrawal,
    UNASSIGNED_PAYMENTS: UnassignedPayments,
  };

  const TabContent: FC = tabs[selectedTab];

  return (
    <Stack
      direction="column"
      sx={{
        width: '100%',
        rowGap: 3,
        my: 3,
      }}
    >
      <Typography variant="h4">{t('financial-management')}</Typography>
      <Box>
        <Tabs
          value={selectedTab}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab
            onClick={() => push(paths.financial.accountToAccount)}
            value="ACCOUNT_TO_ACCOUNT"
            label={t('account-to-account')}
          />
          <Tab
            onClick={() => push(paths.financial.cardToCard)}
            value="CARD_TO_CARD"
            label={t('card-to-card')}
          />
          <Tab
            onClick={() => push(paths.financial.tomanWithdraw)}
            value="RIAL_WITHDRAWAL"
            label={t('rial-withdrawal')}
          />
          {can(PERM.fiatSearchIdentifiedDeposits) && (
            <Tab
              onClick={() => push(paths.financial.unassignedPayments)}
              value="UNASSIGNED_PAYMENTS"
              label={t('unassigned-payments')}
            />
          )}
        </Tabs>
      </Box>
      <Paper>
        <TabContent />
      </Paper>
    </Stack>
  );
};

export default Financial;
