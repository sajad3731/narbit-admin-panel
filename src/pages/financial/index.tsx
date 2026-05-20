import type { TabsOwnProps } from '@mui/material';

import { type FC, useState } from 'react';

import { Box, Tab, Tabs, Stack, Paper, useTheme, Typography, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';

import { CardToCard } from './card-to-card';
import { RialWithdrawal } from './rial-withdrawal';
import { AccountToAccount } from './account-to-account';
import { ComingSoonTab } from './components/coming-soon-tab';
import { TabLabelWithNew } from './components/tab-label-with-new';

// ------------------------------------------------------------ //

type TABS_TYPE = 'ACCOUNT_TO_ACCOUNT' | 'CARD_TO_CARD' | 'RIAL_WITHDRAWAL' | 'CRYPTO_WITHDRAWAL';

const Financial: FC = () => {
  // =============== STATES =============== //
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('ACCOUNT_TO_ACCOUNT');

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  const tabs: Record<TABS_TYPE, FC> = {
    ACCOUNT_TO_ACCOUNT: AccountToAccount,
    CARD_TO_CARD: CardToCard,
    RIAL_WITHDRAWAL: RialWithdrawal,
    CRYPTO_WITHDRAWAL: ComingSoonTab,
  };

  const TabContent: FC = tabs[selectedTab];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Typography variant="h4">{t('financial-management')}</Typography>
      <Box>
        <Tabs
          value={selectedTab}
          onChange={handleChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab value="ACCOUNT_TO_ACCOUNT" label={t('account-to-account')} />
          <Tab value="CARD_TO_CARD" label={t('card-to-card')} />
          <Tab value="RIAL_WITHDRAWAL" label={t('rial-withdrawal')} />
          <Tab
            value="CRYPTO_WITHDRAWAL"
            label={<TabLabelWithNew>{t('crypto-withdrawal')}</TabLabelWithNew>}
          />
        </Tabs>
      </Box>
      <Paper>
        <TabContent />
      </Paper>
    </Stack>
  );
};

export default Financial;
